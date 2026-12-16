import { db, EndpointError } from 'sdk';
import { eq } from 'sdk/db';
import { trades, userCards, users } from '../schema.js';
import { CARDS_BY_ID } from '../lib/cards-data.js';
import {
  getOrCreateSyncedUser,
  getUserCollectionMap,
  nowUnixSec,
  requireTelegramUser,
} from '../lib/boosters.js';
import { ensureUserDailyReset } from '../lib/quests.js';

const MAX_DAILY_TRADES = 3;

async function adjustCardQty(telegramId, cardId, delta) {
  const compositeId = `${telegramId}:${cardId}`;
  const existing = await db.select().from(userCards).where(eq(userCards.id, compositeId)).get();
  const current = existing ? existing.quantity : 0;
  const next = current + delta;

  if (next < 0) {
    throw new EndpointError('Carte insuffisante pour cet échange.', { code: 'NOT_OWNED' });
  }
  if (!existing && next > 0) {
    await db
      .insert(userCards)
      .values({ id: compositeId, telegramId, cardId, quantity: next })
      .run();
  } else if (existing && next === 0) {
    await db.delete(userCards).where(eq(userCards.id, compositeId)).run();
  } else if (existing) {
    await db
      .update(userCards)
      .set({ quantity: next })
      .where(eq(userCards.id, compositeId))
      .run();
  }
}

/**
 * Gestion des échanges 1v1 entre amis (Salon de Coloc) :
 * - action: 'list'   -> liste les échanges entrants/sortants + joueurs disponibles
 * - action: 'create' -> crée une offre (même rareté, hors Exclusives 👑)
 * - action: 'accept' -> valide possession + limite 3/jour des deux côtés et échange les cartes
 * - action: 'cancel' -> annule ou refuse une offre
 */
export default async function (input, ctx) {
  const tgUser = requireTelegramUser(ctx);
  const synced = await getOrCreateSyncedUser(tgUser);
  const me = await ensureUserDailyReset(synced.row);
  const action = input?.action || 'list';

  if (action === 'list') {
    const allUsers = await db.select().from(users).all();
    const userMap = Object.fromEntries(
      allUsers.map((u) => [
        u.telegramId,
        { telegramId: u.telegramId, displayName: u.displayName, username: u.username },
      ]),
    );

    const allTrades = await db.select().from(trades).all();
    const mine = allTrades
      .filter((t) => t.fromUserId === tgUser.id || t.toUserId === tgUser.id)
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 30)
      .map((t) => ({
        id: t.id,
        fromUserId: t.fromUserId,
        fromName: userMap[t.fromUserId]?.displayName || `#${t.fromUserId}`,
        toUserId: t.toUserId,
        toName: userMap[t.toUserId]?.displayName || `#${t.toUserId}`,
        offeredCardId: t.offeredCardId,
        requestedCardId: t.requestedCardId,
        status: t.status,
        createdAt: t.createdAt,
      }));

    const friends = allUsers
      .filter((u) => u.telegramId !== tgUser.id)
      .map((u) => ({
        telegramId: u.telegramId,
        displayName: u.displayName,
        username: u.username,
      }));

    return {
      dailyTradesCount: me.dailyTradesCount,
      dailyTradesLimit: MAX_DAILY_TRADES,
      trades: mine,
      friends,
    };
  }

  if (action === 'create') {
    if (me.dailyTradesCount >= MAX_DAILY_TRADES) {
      throw new EndpointError(`Limite atteinte (${MAX_DAILY_TRADES} échanges / jour max).`, {
        code: 'DAILY_TRADE_LIMIT',
      });
    }

    const toUserId = Number(input?.toUserId);
    const offeredCardId = input?.offeredCardId;
    const requestedCardId = input?.requestedCardId;

    if (!toUserId || toUserId === tgUser.id) {
      throw new EndpointError('Choisis un autre joueur pour l’échange.', { code: 'INVALID_PEER' });
    }

    const offered = CARDS_BY_ID[offeredCardId];
    const requested = CARDS_BY_ID[requestedCardId];
    if (!offered || !requested) {
      throw new EndpointError('Carte inconnue.', { code: 'UNKNOWN_CARD' });
    }
    if (offered.rarity === 'secret' || requested.rarity === 'secret' || offered.exclusiveSource || requested.exclusiveSource) {
      throw new EndpointError('Les cartes Exclusives / Secrètes (👑) ne sont pas échangeables.', {
        code: 'EXCLUSIVE_NOT_TRADEABLE',
      });
    }
    if (offered.rarity !== requested.rarity) {
      throw new EndpointError('Les deux cartes doivent être de la même rareté.', {
        code: 'RARITY_MISMATCH',
      });
    }

    const { collection } = await getUserCollectionMap(tgUser.id);
    if (!collection[offeredCardId] || collection[offeredCardId] < 1) {
      throw new EndpointError('Tu ne possèdes pas la carte proposée.', { code: 'NOT_OWNED' });
    }

    const tradeId = `tr_${nowUnixSec()}_${Math.random().toString(36).slice(2, 7)}`;
    await db
      .insert(trades)
      .values({
        id: tradeId,
        fromUserId: tgUser.id,
        toUserId,
        offeredCardId,
        requestedCardId,
        status: 'pending',
        createdAt: nowUnixSec(),
      })
      .run();

    return { ok: true, tradeId };
  }

  if (action === 'cancel') {
    const tradeId = input?.tradeId;
    const tr = await db.select().from(trades).where(eq(trades.id, tradeId)).get();
    if (!tr || tr.status !== 'pending') {
      throw new EndpointError('Offre introuvable ou déjà clôturée.', { code: 'TRADE_NOT_FOUND' });
    }
    if (tr.fromUserId !== tgUser.id && tr.toUserId !== tgUser.id) {
      throw new EndpointError('Tu ne participes pas à cet échange.', { code: 'FORBIDDEN' });
    }

    await db.update(trades).set({ status: 'cancelled' }).where(eq(trades.id, tradeId)).run();
    return { ok: true };
  }

  if (action === 'accept') {
    const tradeId = input?.tradeId;
    const tr = await db.select().from(trades).where(eq(trades.id, tradeId)).get();
    if (!tr || tr.status !== 'pending') {
      throw new EndpointError('Offre introuvable ou déjà clôturée.', { code: 'TRADE_NOT_FOUND' });
    }
    if (tr.toUserId !== tgUser.id) {
      throw new EndpointError('Seul le destinataire peut accepter cette offre.', {
        code: 'FORBIDDEN',
      });
    }

    const fromRaw = await db.select().from(users).where(eq(users.telegramId, tr.fromUserId)).get();
    if (!fromRaw) throw new EndpointError('Expéditeur introuvable.', { code: 'NOT_FOUND' });
    const fromUser = await ensureUserDailyReset(fromRaw);

    if (me.dailyTradesCount >= MAX_DAILY_TRADES) {
      throw new EndpointError(`Tu as déjà fait ${MAX_DAILY_TRADES} échanges aujourd’hui.`, {
        code: 'DAILY_TRADE_LIMIT',
      });
    }
    if (fromUser.dailyTradesCount >= MAX_DAILY_TRADES) {
      throw new EndpointError('Ton ami a déjà atteint sa limite de 3 échanges aujourd’hui.', {
        code: 'PEER_TRADE_LIMIT',
      });
    }

    const fromCol = (await getUserCollectionMap(tr.fromUserId)).collection;
    const toCol = (await getUserCollectionMap(tr.toUserId)).collection;
    if (!fromCol[tr.offeredCardId] || fromCol[tr.offeredCardId] < 1) {
      throw new EndpointError('Ton ami ne possède plus la carte proposée.', { code: 'NOT_OWNED' });
    }
    if (!toCol[tr.requestedCardId] || toCol[tr.requestedCardId] < 1) {
      throw new EndpointError('Tu ne possèdes pas la carte demandée.', { code: 'NOT_OWNED' });
    }

    // Exécution de l'échange
    await adjustCardQty(tr.fromUserId, tr.offeredCardId, -1);
    await adjustCardQty(tr.toUserId, tr.requestedCardId, -1);
    await adjustCardQty(tr.fromUserId, tr.requestedCardId, +1);
    await adjustCardQty(tr.toUserId, tr.offeredCardId, +1);

    await db.update(trades).set({ status: 'accepted' }).where(eq(trades.id, tradeId)).run();
    await db
      .update(users)
      .set({ dailyTradesCount: me.dailyTradesCount + 1 })
      .where(eq(users.telegramId, tgUser.id))
      .run();
    await db
      .update(users)
      .set({ dailyTradesCount: fromUser.dailyTradesCount + 1 })
      .where(eq(users.telegramId, tr.fromUserId))
      .run();

    const updatedCol = await getUserCollectionMap(tgUser.id);
    return {
      ok: true,
      collection: updatedCol.collection,
      uniqueOwned: updatedCol.uniqueOwned,
      totalCopies: updatedCol.totalCopies,
      dailyTradesCount: me.dailyTradesCount + 1,
    };
  }

  throw new EndpointError('Action trade inconnue.', { code: 'INVALID_ACTION' });
}

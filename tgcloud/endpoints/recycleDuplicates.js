import { db, EndpointError } from 'sdk';
import { eq } from 'sdk/db';
import { userCards, users } from '../schema.js';
import { CARDS_BY_ID } from '../lib/cards-data.js';
import {
  computeBoosterState,
  getOrCreateSyncedUser,
  getUserCollectionMap,
  grantCardsToUser,
  requireTelegramUser,
} from '../lib/boosters.js';

export const TOKEN_VALUES = {
  common: 1,
  uncommon: 3,
  rare: 8,
  ultra_rare: 20,
  secret: 40,
};

const COST_BOOSTER = 15;
const COST_COMMON = 10;

/**
 * Recyclage ciblé (anti-erreur) + Boutique Jetons (Option C) :
 * - action: 'burn'         -> recycle 1 doublon d'une carte précise (qty > 1) en jetons selon rareté
 * - action: 'spendBooster' -> 15 jetons => +1 booster aléatoire
 * - action: 'spendCommon'  -> 10 jetons => 1 Commune (●) manquante au choix
 */
export default async function (input, ctx) {
  const tgUser = requireTelegramUser(ctx);
  const { row, booster, nowSec } = await getOrCreateSyncedUser(tgUser);
  const action = input?.action;
  const currentTokens = row.recycleTokens || 0;

  if (action === 'burn') {
    const cardId = input?.cardId;
    const def = CARDS_BY_ID[cardId];
    if (!def) {
      throw new EndpointError('Carte inconnue.', { code: 'UNKNOWN_CARD' });
    }

    const compositeId = `${tgUser.id}:${cardId}`;
    const existing = await db.select().from(userCards).where(eq(userCards.id, compositeId)).get();
    if (!existing || existing.quantity < 2) {
      throw new EndpointError(
        'Tu dois posséder au moins 2 exemplaires de cette carte pour en recycler un doublon.',
        { code: 'NO_DUPLICATE' },
      );
    }

    const gained = TOKEN_VALUES[def.rarity] || 1;
    const nextTokens = currentTokens + gained;

    await db
      .update(userCards)
      .set({ quantity: existing.quantity - 1 })
      .where(eq(userCards.id, compositeId))
      .run();

    await db
      .update(users)
      .set({ recycleTokens: nextTokens })
      .where(eq(users.telegramId, tgUser.id))
      .run();

    const col = await getUserCollectionMap(tgUser.id);
    return {
      ok: true,
      action: 'burn',
      gainedTokens: gained,
      recycleTokens: nextTokens,
      collection: col.collection,
      uniqueOwned: col.uniqueOwned,
      totalCopies: col.totalCopies,
    };
  }

  if (action === 'spendBooster') {
    if (currentTokens < COST_BOOSTER) {
      throw new EndpointError(`Il te faut ${COST_BOOSTER} jetons (${currentTokens} dispo).`, {
        code: 'NOT_ENOUGH_TOKENS',
      });
    }

    const nextTokens = currentTokens - COST_BOOSTER;
    const nextBonus = (row.bonusBoosters || 0) + 1;

    await db
      .update(users)
      .set({ recycleTokens: nextTokens, bonusBoosters: nextBonus })
      .where(eq(users.telegramId, tgUser.id))
      .run();

    const updatedBooster = computeBoosterState(booster.energy, booster.lastBoosterAt, nowSec);
    return {
      ok: true,
      action: 'spendBooster',
      recycleTokens: nextTokens,
      boosters: {
        energy: updatedBooster.energy,
        maxEnergy: updatedBooster.maxEnergy,
        bonusBoosters: nextBonus,
        rechargeSeconds: updatedBooster.rechargeSeconds,
        nextBoosterInSeconds: updatedBooster.nextBoosterInSeconds,
      },
    };
  }

  if (action === 'spendCommon') {
    const targetCardId = input?.targetCardId;
    const def = CARDS_BY_ID[targetCardId];
    if (!def || def.rarity !== 'common' || def.exclusiveSource) {
      throw new EndpointError('Seule une Commune (●) non exclusive peut être choisie.', {
        code: 'INVALID_COMMON_TARGET',
      });
    }
    if (currentTokens < COST_COMMON) {
      throw new EndpointError(`Il te faut ${COST_COMMON} jetons (${currentTokens} dispo).`, {
        code: 'NOT_ENOUGH_TOKENS',
      });
    }

    const { collection } = await getUserCollectionMap(tgUser.id);
    if ((collection[targetCardId] || 0) > 0) {
      throw new EndpointError('Tu possèdes déjà cette Commune !', { code: 'ALREADY_OWNED' });
    }

    const nextTokens = currentTokens - COST_COMMON;
    await db
      .update(users)
      .set({ recycleTokens: nextTokens })
      .where(eq(users.telegramId, tgUser.id))
      .run();

    await grantCardsToUser(tgUser.id, [targetCardId]);
    const col = await getUserCollectionMap(tgUser.id);
    return {
      ok: true,
      action: 'spendCommon',
      grantedCardId: targetCardId,
      recycleTokens: nextTokens,
      collection: col.collection,
      uniqueOwned: col.uniqueOwned,
      totalCopies: col.totalCopies,
    };
  }

  throw new EndpointError('Action de recyclage inconnue.', { code: 'INVALID_ACTION' });
}

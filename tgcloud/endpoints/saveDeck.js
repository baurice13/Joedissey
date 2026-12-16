import { db, EndpointError } from 'sdk';
import { eq } from 'sdk/db';
import { decks, users } from '../schema.js';
import { CARDS_BY_ID } from '../lib/cards-data.js';
import { validateFormation } from '../lib/battle-engine.js';
import {
  getOrCreateSyncedUser,
  getUserCollectionMap,
  nowUnixSec,
  requireTelegramUser,
} from '../lib/boosters.js';

/**
 * Sauvegarde le deck de 10 cartes uniques (unicité stricte sur baseCardId)
 * et optionnellement l'équipe de défense asynchrone (5 cartes, 1-3 devant).
 */
export default async function (input, ctx) {
  const tgUser = requireTelegramUser(ctx);
  await getOrCreateSyncedUser(tgUser);
  const { collection } = await getUserCollectionMap(tgUser.id);

  const cardIds = input?.cardIds;
  if (!Array.isArray(cardIds) || cardIds.length !== 10) {
    throw new EndpointError('Un deck doit contenir exactement 10 cartes.', { code: 'INVALID_DECK' });
  }

  const seenBase = new Set();
  for (const cardId of cardIds) {
    const def = CARDS_BY_ID[cardId];
    if (!def) {
      throw new EndpointError(`Carte inconnue : ${cardId}`, { code: 'UNKNOWN_CARD' });
    }
    if (!collection[cardId] || collection[cardId] < 1) {
      throw new EndpointError(`Tu ne possèdes pas la carte ${def.name}.`, { code: 'NOT_OWNED' });
    }
    if (seenBase.has(def.baseCardId)) {
      throw new EndpointError(
        `Doublon interdit dans le deck (${def.name} / Illustration Alternative).`,
        { code: 'DUPLICATE_BASE_CARD' },
      );
    }
    seenBase.add(def.baseCardId);
  }

  // Optionnel : valider et sauver l'équipe de défense asynchrone (5 cartes)
  let defenseTeam = null;
  if (Array.isArray(input?.defenseTeam) && input.defenseTeam.length === 5) {
    const check = validateFormation(input.defenseTeam);
    if (!check.ok) {
      throw new EndpointError(check.error, { code: 'INVALID_DEFENSE' });
    }
    const seenDefBase = new Set();
    for (const slot of input.defenseTeam) {
      const def = CARDS_BY_ID[slot.cardId];
      if (!def || !collection[slot.cardId]) {
        throw new EndpointError('Équipe de défense invalide (carte non possédée).', {
          code: 'INVALID_DEFENSE',
        });
      }
      if (seenDefBase.has(def.baseCardId)) {
        throw new EndpointError('Doublon interdit dans l’équipe de défense.', {
          code: 'DUPLICATE_BASE_CARD',
        });
      }
      seenDefBase.add(def.baseCardId);
    }
    defenseTeam = input.defenseTeam.map((s) => ({
      cardId: s.cardId,
      row: s.row === 'front' ? 'front' : 'back',
    }));
  } else {
    // Défense par défaut à partir des 5 premières cartes du deck (2 devant, 3 derrière)
    defenseTeam = cardIds.slice(0, 5).map((cardId, idx) => ({
      cardId,
      row: idx < 2 ? 'front' : 'back',
    }));
  }

  const deckId = `${tgUser.id}:0`;
  const existing = await db.select().from(decks).where(eq(decks.id, deckId)).get();
  const payloadJson = JSON.stringify(cardIds);

  if (existing) {
    await db
      .update(decks)
      .set({ cardIdsJson: payloadJson, updatedAt: nowUnixSec() })
      .where(eq(decks.id, deckId))
      .run();
  } else {
    await db
      .insert(decks)
      .values({
        id: deckId,
        telegramId: tgUser.id,
        name: 'Deck Fanfare #1',
        cardIdsJson: payloadJson,
        slotIndex: 0,
        updatedAt: nowUnixSec(),
      })
      .run();
  }

  await db
    .update(users)
    .set({ defenseDeckJson: JSON.stringify(defenseTeam) })
    .where(eq(users.telegramId, tgUser.id))
    .run();

  return {
    ok: true,
    deck: cardIds,
    defenseTeam,
  };
}

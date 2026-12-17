import { db, EndpointError } from 'sdk';
import { eq } from 'sdk/db';
import { decks, users } from '../schema.js';
import { CARDS_BY_ID } from '../lib/cards-data.js';
import {
  drawWelcomePackCardIds,
  getOrCreateSyncedUser,
  grantCardsToUser,
  nowUnixSec,
  requireTelegramUser,
} from '../lib/boosters.js';

/**
 * Construit une équipe de défense 5 cartes équilibrée (2 plus gros PV devant, 3 derrière).
 */
function buildStarterDefenseTeam(cardIds) {
  const byHpDesc = [...cardIds].sort(
    (a, b) => (CARDS_BY_ID[b]?.hp || 0) - (CARDS_BY_ID[a]?.hp || 0),
  );
  const frontIds = byHpDesc.slice(0, 2);
  const backIds = byHpDesc
    .slice(2)
    .sort((a, b) => (CARDS_BY_ID[b]?.atk || 0) - (CARDS_BY_ID[a]?.atk || 0))
    .slice(0, 3);
  return [
    ...frontIds.map((cardId) => ({ cardId, row: 'front' })),
    ...backIds.map((cardId) => ({ cardId, row: 'back' })),
  ];
}

/**
 * Offre le Pack de Bienvenue (10 cartes uniques) une seule fois par compte
 * et pré-remplit automatiquement le 1er deck (10 cartes) + l'équipe de défense (5 cartes).
 */
export default async function (_input, ctx) {
  const tgUser = requireTelegramUser(ctx);
  const { row, booster } = await getOrCreateSyncedUser(tgUser);

  if (row.welcomeClaimed) {
    throw new EndpointError('Tu as déjà récupéré ton Pack de Bienvenue !', {
      code: 'ALREADY_CLAIMED',
    });
  }

  const drawnIds = drawWelcomePackCardIds();
  const granted = await grantCardsToUser(tgUser.id, drawnIds);

  // Pré-remplissage automatique du 1er deck s'il n'existe pas encore
  const deckId = `${tgUser.id}:0`;
  const existingDeck = await db.select().from(decks).where(eq(decks.id, deckId)).get();
  let starterDeck = null;
  let starterDefense = null;

  if (!existingDeck && drawnIds.length === 10) {
    starterDeck = drawnIds;
    starterDefense = buildStarterDefenseTeam(drawnIds);
    await db
      .insert(decks)
      .values({
        id: deckId,
        telegramId: tgUser.id,
        name: 'Deck Fanfare #1',
        cardIdsJson: JSON.stringify(starterDeck),
        slotIndex: 0,
        updatedAt: nowUnixSec(),
      })
      .run();
  }

  await db
    .update(users)
    .set(
      starterDefense && !row.defenseDeckJson
        ? { welcomeClaimed: 1, defenseDeckJson: JSON.stringify(starterDefense) }
        : { welcomeClaimed: 1 },
    )
    .where(eq(users.telegramId, tgUser.id))
    .run();

  return {
    cards: granted.cards,
    boosters: {
      energy: booster.energy,
      maxEnergy: booster.maxEnergy,
      bonusBoosters: row.bonusBoosters || 0,
      rechargeSeconds: booster.rechargeSeconds,
      nextBoosterInSeconds: booster.nextBoosterInSeconds,
    },
    uniqueOwned: granted.uniqueOwned,
    totalCopies: granted.totalCopies,
    ...(starterDeck ? { deck: starterDeck } : {}),
    ...(starterDefense ? { defenseTeam: starterDefense } : {}),
  };
}

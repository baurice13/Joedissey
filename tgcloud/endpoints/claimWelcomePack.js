import { db, EndpointError } from 'sdk';
import { eq } from 'sdk/db';
import { users } from '../schema.js';
import {
  drawWelcomePackCardIds,
  getOrCreateSyncedUser,
  grantCardsToUser,
  requireTelegramUser,
} from '../lib/boosters.js';

/**
 * Offre le Pack de Bienvenue (10 cartes uniques) une seule fois par compte.
 */
export default async function (_input, ctx) {
  const tgUser = requireTelegramUser(ctx);
  const { row, booster } = await getOrCreateSyncedUser(tgUser);

  if (row.welcomeClaimed) {
    throw new EndpointError('Tu as déjà récupéré ton Pack de Bienvenue !', {
      code: 'ALREADY_CLAIMED',
    });
  }

  await db
    .update(users)
    .set({ welcomeClaimed: 1 })
    .where(eq(users.telegramId, tgUser.id))
    .run();

  const drawnIds = drawWelcomePackCardIds();
  const granted = await grantCardsToUser(tgUser.id, drawnIds);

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
  };
}

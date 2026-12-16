import { db, EndpointError } from 'sdk';
import { eq } from 'sdk/db';
import { users } from '../schema.js';
import {
  computeBoosterState,
  drawBoosterCardIds,
  getOrCreateSyncedUser,
  grantCardsToUser,
  MAX_BOOSTERS,
  requireTelegramUser,
} from '../lib/boosters.js';
import { incrementQuest } from '../lib/quests.js';

/**
 * Ouvre 1 booster (5 cartes, dont 1 ◆ ou mieux garantie) côté serveur (100 % anti-cheat).
 */
export default async function (_input, ctx) {
  const tgUser = requireTelegramUser(ctx);
  const { booster, nowSec } = await getOrCreateSyncedUser(tgUser);

  if (booster.energy < 1) {
    throw new EndpointError('Aucun booster disponible pour le moment. Reviens bientôt !', {
      code: 'NO_BOOSTER_ENERGY',
      nextBoosterInSeconds: booster.nextBoosterInSeconds,
    });
  }

  const nextEnergy = booster.energy - 1;
  // Si la jauge était pleine (6/6), le chrono de 2h repart maintenant.
  const nextLastAt = booster.energy >= MAX_BOOSTERS ? nowSec : booster.lastBoosterAt;

  await db
    .update(users)
    .set({
      boosterEnergy: nextEnergy,
      lastBoosterAt: nextLastAt,
    })
    .where(eq(users.telegramId, tgUser.id))
    .run();

  const drawnIds = drawBoosterCardIds();
  const granted = await grantCardsToUser(tgUser.id, drawnIds);
  await incrementQuest(tgUser.id, 'open_booster', 1);
  const updatedBooster = computeBoosterState(nextEnergy, nextLastAt, nowSec);

  return {
    cards: granted.cards,
    boosters: {
      energy: updatedBooster.energy,
      maxEnergy: updatedBooster.maxEnergy,
      rechargeSeconds: updatedBooster.rechargeSeconds,
      nextBoosterInSeconds: updatedBooster.nextBoosterInSeconds,
    },
    uniqueOwned: granted.uniqueOwned,
    totalCopies: granted.totalCopies,
  };
}

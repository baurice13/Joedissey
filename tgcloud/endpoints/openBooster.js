import { db, EndpointError } from 'sdk';
import { eq } from 'sdk/db';
import { users } from '../schema.js';
import {
  computeBoosterState,
  drawBoosterCardIds,
  getOrCreateSyncedUser,
  grantCardsToUser,
  isInfiniteBoosterUser,
  MAX_BOOSTERS,
  requireTelegramUser,
} from '../lib/boosters.js';
import { incrementQuest } from '../lib/quests.js';

/**
 * Ouvre 1 booster (5 cartes, dont 1 ◆ ou mieux garantie) côté serveur (100 % anti-cheat).
 * - input.source === 'bonus' -> consomme 1 booster de Quête/Bonus (`bonusBoosters`)
 * - sinon ('gauge')          -> consomme 1 booster de la jauge 6/6 (`boosterEnergy`)
 */
export default async function (input, ctx) {
  const tgUser = requireTelegramUser(ctx);
  const { row, booster, nowSec } = await getOrCreateSyncedUser(tgUser);
  const source = input?.source === 'bonus' ? 'bonus' : 'gauge';
  const isDevInfinite = isInfiniteBoosterUser(tgUser.id);
  const currentBonus = row.bonusBoosters || 0;

  let nextEnergy = booster.energy;
  let nextLastAt = booster.lastBoosterAt;
  let nextBonus = currentBonus;

  if (!isDevInfinite) {
    if (source === 'bonus') {
      if (currentBonus < 1) {
        throw new EndpointError('Aucun booster de quête / bonus disponible !', {
          code: 'NO_BONUS_BOOSTER',
        });
      }
      nextBonus = currentBonus - 1;
      await db
        .update(users)
        .set({ bonusBoosters: nextBonus })
        .where(eq(users.telegramId, tgUser.id))
        .run();
    } else {
      if (booster.energy < 1) {
        throw new EndpointError('Aucun booster disponible dans la jauge 6/6. Reviens bientôt !', {
          code: 'NO_BOOSTER_ENERGY',
          nextBoosterInSeconds: booster.nextBoosterInSeconds,
        });
      }
      nextEnergy = booster.energy - 1;
      nextLastAt = booster.energy >= MAX_BOOSTERS ? nowSec : booster.lastBoosterAt;
      await db
        .update(users)
        .set({
          boosterEnergy: nextEnergy,
          lastBoosterAt: nextLastAt,
        })
        .where(eq(users.telegramId, tgUser.id))
        .run();
    }
  }

  const drawnIds = drawBoosterCardIds();
  const granted = await grantCardsToUser(tgUser.id, drawnIds);
  await incrementQuest(tgUser.id, 'open_booster', 1);
  const updatedBooster = computeBoosterState(nextEnergy, nextLastAt, nowSec);

  return {
    cards: granted.cards,
    boosters: {
      energy: isDevInfinite ? updatedBooster.maxEnergy : updatedBooster.energy,
      maxEnergy: updatedBooster.maxEnergy,
      bonusBoosters: isDevInfinite ? Math.max(99, nextBonus) : nextBonus,
      rechargeSeconds: updatedBooster.rechargeSeconds,
      nextBoosterInSeconds: isDevInfinite ? null : updatedBooster.nextBoosterInSeconds,
    },
    uniqueOwned: granted.uniqueOwned,
    totalCopies: granted.totalCopies,
  };
}

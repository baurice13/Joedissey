import { db, EndpointError } from 'sdk';
import { eq } from 'sdk/db';
import { dailyQuests, users } from '../schema.js';
import {
  computeBoosterState,
  getOrCreateSyncedUser,
  requireTelegramUser,
} from '../lib/boosters.js';
import { getOrInitDailyQuests, QUEST_DEFS, todayUtcDate } from '../lib/quests.js';

/**
 * Réclame la récompense d'une quête quotidienne complétée (+1 booster).
 */
export default async function (input, ctx) {
  const tgUser = requireTelegramUser(ctx);
  const { row, booster, nowSec } = await getOrCreateSyncedUser(tgUser);

  const questType = input?.questType;
  const def = QUEST_DEFS.find((q) => q.questType === questType);
  if (!def) {
    throw new EndpointError('Quête inconnue.', { code: 'UNKNOWN_QUEST' });
  }

  await getOrInitDailyQuests(tgUser.id);
  const id = `${tgUser.id}:${todayUtcDate()}:${questType}`;
  const qRow = await db.select().from(dailyQuests).where(eq(dailyQuests.id, id)).get();

  if (!qRow || qRow.progress < def.target) {
    throw new EndpointError('Cette quête n’est pas encore terminée.', { code: 'NOT_COMPLETED' });
  }
  if (qRow.claimed) {
    throw new EndpointError('Récompense déjà récupérée aujourd’hui.', { code: 'ALREADY_CLAIMED' });
  }

  await db.update(dailyQuests).set({ claimed: 1 }).where(eq(dailyQuests.id, id)).run();

  const nextBonus = (row.bonusBoosters || 0) + def.rewardBoosters;
  await db
    .update(users)
    .set({ bonusBoosters: nextBonus })
    .where(eq(users.telegramId, tgUser.id))
    .run();

  const updatedBooster = computeBoosterState(booster.energy, booster.lastBoosterAt, nowSec);
  const quests = await getOrInitDailyQuests(tgUser.id);

  return {
    ok: true,
    boosters: {
      energy: updatedBooster.energy,
      maxEnergy: updatedBooster.maxEnergy,
      bonusBoosters: nextBonus,
      rechargeSeconds: updatedBooster.rechargeSeconds,
      nextBoosterInSeconds: updatedBooster.nextBoosterInSeconds,
    },
    dailyQuests: quests,
  };
}

import { db } from 'sdk';
import { eq } from 'sdk/db';
import { dailyQuests, users } from '../schema.js';

export const QUEST_DEFS = [
  { questType: 'open_booster', label: 'Ouvrir 1 booster', target: 1, rewardBoosters: 1 },
  { questType: 'play_story', label: 'Jouer 1 combat d’Histoire', target: 1, rewardBoosters: 1 },
  { questType: 'win_story', label: 'Gagner 2 combats d’Histoire', target: 2, rewardBoosters: 1 },
];

export function todayUtcDate() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Réinitialise les compteurs journaliers du joueur si la date UTC a changé.
 */
export async function ensureUserDailyReset(row) {
  const today = todayUtcDate();
  if (row.lastDailyReset === today) return row;

  await db
    .update(users)
    .set({
      dailyStoryRuns: 0,
      dailyTradesCount: 0,
      dailyRankedCount: 0,
      lastDailyReset: today,
    })
    .where(eq(users.telegramId, row.telegramId))
    .run();

  return {
    ...row,
    dailyStoryRuns: 0,
    dailyTradesCount: 0,
    dailyRankedCount: 0,
    lastDailyReset: today,
  };
}

/**
 * Retourne les 3 quêtes du jour du joueur (en les créant si besoin).
 */
export async function getOrInitDailyQuests(telegramId) {
  const today = todayUtcDate();
  const rows = await db
    .select()
    .from(dailyQuests)
    .where(eq(dailyQuests.telegramId, telegramId))
    .all();

  const todayRows = rows.filter((r) => r.date === today);
  const byType = Object.fromEntries(todayRows.map((r) => [r.questType, r]));

  const result = [];
  for (const def of QUEST_DEFS) {
    let q = byType[def.questType];
    if (!q) {
      const id = `${telegramId}:${today}:${def.questType}`;
      await db
        .insert(dailyQuests)
        .values({
          id,
          telegramId,
          date: today,
          questType: def.questType,
          progress: 0,
          target: def.target,
          claimed: 0,
        })
        .run();
      q = {
        id,
        telegramId,
        date: today,
        questType: def.questType,
        progress: 0,
        target: def.target,
        claimed: 0,
      };
    }
    result.push({
      questType: def.questType,
      label: def.label,
      progress: Math.min(q.progress, def.target),
      target: def.target,
      claimed: Boolean(q.claimed),
      rewardBoosters: def.rewardBoosters,
    });
  }

  return result;
}

export async function incrementQuest(telegramId, questType, delta = 1) {
  const today = todayUtcDate();
  const def = QUEST_DEFS.find((q) => q.questType === questType);
  if (!def) return;

  await getOrInitDailyQuests(telegramId);
  const id = `${telegramId}:${today}:${questType}`;
  const existing = await db.select().from(dailyQuests).where(eq(dailyQuests.id, id)).get();
  if (!existing) return;

  const nextProgress = Math.min(def.target, existing.progress + delta);
  if (nextProgress !== existing.progress) {
    await db
      .update(dailyQuests)
      .set({ progress: nextProgress })
      .where(eq(dailyQuests.id, id))
      .run();
  }
}

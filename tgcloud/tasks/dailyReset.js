import { db } from 'sdk';
import { users } from '../schema.js';

/**
 * Tâche planifiée quotidienne (00:00 UTC) via tgcloud.jsonc `schedules`.
 * Remet à zéro les compteurs quotidiens (Histoire, échanges, matchs classés).
 */
export default async function () {
  const today = new Date().toISOString().slice(0, 10);
  await db
    .update(users)
    .set({
      dailyStoryRuns: 0,
      dailyTradesCount: 0,
      dailyRankedCount: 0,
      lastDailyReset: today,
    })
    .run();
}

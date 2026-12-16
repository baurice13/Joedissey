import { db } from 'sdk';
import { users } from '../schema.js';

/**
 * Cron mensuel (1er de chaque mois à 00:00 UTC) :
 * - Remet à zéro les points de saison PvP pour le nouveau mois.
 * - La Tour Mensuelle utilise automatiquement la nouvelle `season_id` (YYYY-MM).
 */
export default async function () {
  await db.update(users).set({ pvpSeasonPoints: 0 }).run();
}

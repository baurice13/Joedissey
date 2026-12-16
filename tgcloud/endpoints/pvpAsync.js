import { db, EndpointError } from 'sdk';
import { eq } from 'sdk/db';
import { users } from '../schema.js';
import { CARDS_BY_ID } from '../lib/cards-data.js';
import { simulateBattle, validateFormation } from '../lib/battle-engine.js';
import {
  getOrCreateSyncedUser,
  getUserCollectionMap,
  nowUnixSec,
  requireTelegramUser,
} from '../lib/boosters.js';
import { ensureUserDailyReset } from '../lib/quests.js';

const DAILY_RANKED_LIMIT = 5;

function parseDefense(jsonStr) {
  if (!jsonStr) return null;
  try {
    const arr = JSON.parse(jsonStr);
    if (Array.isArray(arr) && arr.length === 5 && validateFormation(arr).ok) {
      return arr;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * PvP Asynchrone + Amical + Classement mensuel fair-play (plafond 5 matchs classés / jour).
 */
export default async function (input, ctx) {
  const tgUser = requireTelegramUser(ctx);
  const synced = await getOrCreateSyncedUser(tgUser);
  const me = await ensureUserDailyReset(synced.row);
  const action = input?.action || 'overview';

  if (action === 'overview') {
    const allUsers = await db.select().from(users).all();

    const opponents = allUsers
      .filter((u) => u.telegramId !== tgUser.id)
      .map((u) => {
        const defense = parseDefense(u.defenseDeckJson);
        if (!defense) return null;
        return {
          telegramId: u.telegramId,
          displayName: u.displayName,
          username: u.username,
          pvpSeasonPoints: u.pvpSeasonPoints,
          defenseTeam: defense,
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.pvpSeasonPoints - a.pvpSeasonPoints);

    const leaderboard = [...allUsers]
      .sort((a, b) => b.pvpSeasonPoints - a.pvpSeasonPoints)
      .slice(0, 20)
      .map((u, idx) => ({
        rank: idx + 1,
        telegramId: u.telegramId,
        displayName: u.displayName,
        username: u.username,
        pvpSeasonPoints: u.pvpSeasonPoints,
      }));

    return {
      mySeasonPoints: me.pvpSeasonPoints,
      dailyRankedCount: me.dailyRankedCount,
      dailyRankedLimit: DAILY_RANKED_LIMIT,
      opponents,
      leaderboard,
    };
  }

  if (action === 'battle') {
    const opponentId = Number(input?.opponentId);
    const mode = input?.mode === 'ranked' ? 'ranked' : 'friendly';
    const playerSlots = input?.playerSlots;

    if (!opponentId || opponentId === tgUser.id) {
      throw new EndpointError('Adversaire invalide.', { code: 'INVALID_OPPONENT' });
    }

    if (mode === 'ranked' && me.dailyRankedCount >= DAILY_RANKED_LIMIT) {
      throw new EndpointError(
        `Plafond de ${DAILY_RANKED_LIMIT} matchs classés/jour atteint ! Tu peux continuer en mode Amical.`,
        { code: 'DAILY_RANKED_LIMIT' },
      );
    }

    const check = validateFormation(playerSlots);
    if (!check.ok) {
      throw new EndpointError(check.error, { code: 'INVALID_FORMATION' });
    }

    const { collection } = await getUserCollectionMap(tgUser.id);
    const seenBase = new Set();
    for (const slot of playerSlots) {
      const def = CARDS_BY_ID[slot.cardId];
      if (!def || !collection[slot.cardId]) {
        throw new EndpointError('Une carte sélectionnée ne t’appartient pas.', {
          code: 'NOT_OWNED',
        });
      }
      if (seenBase.has(def.baseCardId)) {
        throw new EndpointError('Doublon interdit dans l’équipe.', { code: 'DUPLICATE_BASE_CARD' });
      }
      seenBase.add(def.baseCardId);
    }

    const oppRow = await db.select().from(users).where(eq(users.telegramId, opponentId)).get();
    const oppDefense = parseDefense(oppRow?.defenseDeckJson);
    if (!oppRow || !oppDefense) {
      throw new EndpointError('Cet adversaire n’a pas encore enregistré d’équipe de défense.', {
        code: 'NO_DEFENSE',
      });
    }

    // Combat PvP pur (stats égales 1.0 vs 1.0, zéro bonus PvE)
    const battle = simulateBattle({
      playerSlots,
      enemySlots: oppDefense,
      cardsById: CARDS_BY_ID,
      playerStatMult: 1,
      enemyStatMult: 1,
      seedStr: `pvp:${tgUser.id}:${opponentId}:${nowUnixSec()}`,
    });

    let pointsDelta = 0;
    let newSeasonPoints = me.pvpSeasonPoints;
    let nextRankedCount = me.dailyRankedCount;

    if (mode === 'ranked') {
      pointsDelta = battle.winner === 'player' ? 25 : 5;
      newSeasonPoints += pointsDelta;
      nextRankedCount += 1;
      await db
        .update(users)
        .set({
          pvpSeasonPoints: newSeasonPoints,
          dailyRankedCount: nextRankedCount,
        })
        .where(eq(users.telegramId, tgUser.id))
        .run();
    }

    return {
      mode,
      opponentName: oppRow.displayName,
      battle,
      pointsDelta,
      newSeasonPoints,
      dailyRankedCount: nextRankedCount,
      dailyRankedLimit: DAILY_RANKED_LIMIT,
    };
  }

  throw new EndpointError('Action PvP inconnue.', { code: 'INVALID_ACTION' });
}

import { db, EndpointError } from 'sdk';
import { eq } from 'sdk/db';
import { pveProgress, users } from '../schema.js';
import { CARDS_BY_ID } from '../lib/cards-data.js';
import { STORY } from '../lib/story-data.js';
import { simulateBattle, validateFormation } from '../lib/battle-engine.js';
import {
  computeBoosterState,
  getOrCreateSyncedUser,
  getUserCollectionMap,
  grantCardsToUser,
  isInfiniteBoosterUser,
  requireTelegramUser,
} from '../lib/boosters.js';
import {
  ensureUserDailyReset,
  getOrInitDailyQuests,
  incrementQuest,
} from '../lib/quests.js';

function findStageWithPrev(stageId) {
  let prevStage = null;
  for (const ch of STORY.chapters) {
    for (const s of ch.stages) {
      if (s.id === stageId) return { stage: s, prevStage };
      prevStage = s;
    }
  }
  return null;
}

/**
 * Simule un combat du Mode Histoire côté serveur (100 % anti-cheat),
 * valide les récompenses (XP PvE, boosters 1re victoire, carte Exclusive 👑) et renvoie le battleLog.
 */
export default async function (input, ctx) {
  const tgUser = requireTelegramUser(ctx);
  const synced = await getOrCreateSyncedUser(tgUser);
  const row = await ensureUserDailyReset(synced.row);
  const { booster, nowSec } = synced;

  const found = findStageWithPrev(input?.stageId);
  if (!found) {
    throw new EndpointError('Niveau d’Histoire introuvable.', { code: 'STAGE_NOT_FOUND' });
  }
  const { stage, prevStage } = found;

  const infinite = isInfiniteBoosterUser(tgUser.id);

  // Vérification de déblocage séquentiel : le niveau précédent doit être terminé (bypassé pour le compte admin test)
  if (prevStage && !infinite) {
    const prevCleared = await db
      .select()
      .from(pveProgress)
      .where(eq(pveProgress.id, `${tgUser.id}:${prevStage.id}`))
      .get();
    if (!prevCleared) {
      throw new EndpointError(
        `Termine d’abord le niveau ${prevStage.number} (${prevStage.title}) pour débloquer celui-ci.`,
        { code: 'STAGE_LOCKED' },
      );
    }
  }

  if (!infinite && row.dailyStoryRuns >= STORY.dailyStoryLimit) {
    throw new EndpointError(
      `Limite quotidienne atteinte (${STORY.dailyStoryLimit} combats d’Histoire / jour). Reviens demain !`,
      { code: 'DAILY_STORY_LIMIT' },
    );
  }

  const playerSlots = input?.playerSlots;
  const check = validateFormation(playerSlots);
  if (!check.ok) {
    throw new EndpointError(check.error, { code: 'INVALID_FORMATION' });
  }

  // Vérification anti-cheat : possession + unicité baseCardId
  const { collection } = await getUserCollectionMap(tgUser.id);
  const seenBase = new Set();
  for (const slot of playerSlots) {
    const def = CARDS_BY_ID[slot.cardId];
    if (!def || !collection[slot.cardId]) {
      throw new EndpointError('Une des cartes sélectionnées n’est pas dans ta collection.', {
        code: 'NOT_OWNED',
      });
    }
    if (seenBase.has(def.baseCardId)) {
      throw new EndpointError('Impossible d’aligner deux fois la même carte (ou son Alt Art).', {
        code: 'DUPLICATE_BASE_CARD',
      });
    }
    seenBase.add(def.baseCardId);
  }

  // Bonus léger PvE uniquement (+3 % PV/ATQ par niveau PvE au-dessus de 1)
  const playerStatMult = 1 + Math.max(0, row.pveLevel - 1) * 0.03;
  const seedStr = `${tgUser.id}:${stage.id}:${nowSec}`;

  const battle = simulateBattle({
    playerSlots,
    enemySlots: stage.enemySlots,
    cardsById: CARDS_BY_ID,
    playerStatMult,
    enemyStatMult: stage.enemyStatMult,
    seedStr,
  });

  const nextDailyRuns = infinite ? 0 : row.dailyStoryRuns + 1;
  let newPveXp = row.pveXp;
  let newPveLevel = row.pveLevel;
  let boostersGained = 0;
  let exclusiveCardId = null;
  let firstClear = false;
  let xpGained = 0;

  if (battle.winner === 'player') {
    xpGained = stage.xpReward;
    newPveXp += xpGained;
    // 1 niveau tous les 100 XP PvE
    newPveLevel = 1 + Math.floor(newPveXp / 100);

    const progressId = `${tgUser.id}:${stage.id}`;
    const alreadyCleared = await db
      .select()
      .from(pveProgress)
      .where(eq(pveProgress.id, progressId))
      .get();

    if (!alreadyCleared) {
      firstClear = true;
      await db
        .insert(pveProgress)
        .values({
          id: progressId,
          telegramId: tgUser.id,
          stageId: stage.id,
        })
        .run();

      boostersGained = stage.firstClearBoosters || 0;
      if (stage.exclusiveCardId) {
        exclusiveCardId = stage.exclusiveCardId;
        await grantCardsToUser(tgUser.id, [stage.exclusiveCardId]);
      }
    }

    await incrementQuest(tgUser.id, 'win_story', 1);
  } else {
    // Petit XP de participation même en défaite
    xpGained = 10;
    newPveXp += xpGained;
    newPveLevel = 1 + Math.floor(newPveXp / 100);
  }

  await incrementQuest(tgUser.id, 'play_story', 1);

  const nextBonusBoosters = (row.bonusBoosters || 0) + boostersGained;
  await db
    .update(users)
    .set({
      dailyStoryRuns: nextDailyRuns,
      pveXp: newPveXp,
      pveLevel: newPveLevel,
      bonusBoosters: nextBonusBoosters,
    })
    .where(eq(users.telegramId, tgUser.id))
    .run();

  const updatedBooster = computeBoosterState(booster.energy, booster.lastBoosterAt, nowSec);
  const clearedRows = await db
    .select()
    .from(pveProgress)
    .where(eq(pveProgress.telegramId, tgUser.id))
    .all();
  const clearedSet = new Set(clearedRows.map((r) => r.stageId));
  if (battle.winner === 'player') {
    clearedSet.add(stage.id);
  }
  const dailyQuests = await getOrInitDailyQuests(tgUser.id);

  return {
    stageId: stage.id,
    battle,
    rewards: {
      xpGained,
      boostersGained,
      exclusiveCardId,
      firstClear,
      newPveLevel,
      newPveXp,
    },
    boosters: {
      energy: updatedBooster.energy,
      maxEnergy: updatedBooster.maxEnergy,
      bonusBoosters: nextBonusBoosters,
      rechargeSeconds: updatedBooster.rechargeSeconds,
      nextBoosterInSeconds: updatedBooster.nextBoosterInSeconds,
    },
    dailyStoryRuns: nextDailyRuns,
    dailyStoryLimit: STORY.dailyStoryLimit,
    clearedStages: Array.from(clearedSet),
    dailyQuests,
  };
}

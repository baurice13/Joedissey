import { db, EndpointError } from 'sdk';
import { eq } from 'sdk/db';
import { towerProgress, users } from '../schema.js';
import { CARDS_BY_ID } from '../lib/cards-data.js';
import { simulateBattle, validateFormation } from '../lib/battle-engine.js';
import {
  computeBoosterState,
  getOrCreateSyncedUser,
  getUserCollectionMap,
  grantCardsToUser,
  nowUnixSec,
  requireTelegramUser,
} from '../lib/boosters.js';
import {
  currentSeasonId,
  getTowerFloorDef,
  TOTAL_TOWER_FLOORS,
} from '../lib/tower-data.js';

/**
 * Tour des Combats Mensuelle (30 étages, twists tous les 5 étages, reset automatique mensuel).
 */
export default async function (input, ctx) {
  const tgUser = requireTelegramUser(ctx);
  const { row, booster, nowSec } = await getOrCreateSyncedUser(tgUser);
  const seasonId = currentSeasonId();
  const progressId = `${tgUser.id}:${seasonId}`;
  const action = input?.action || 'overview';

  let tp = await db.select().from(towerProgress).where(eq(towerProgress.id, progressId)).get();
  const currentFloor = tp ? tp.currentFloor : 0; // dernier étage validé (0..30)

  if (action === 'overview') {
    const allUsers = await db.select().from(users).all();
    const nameMap = Object.fromEntries(allUsers.map((u) => [u.telegramId, u.displayName]));

    const seasonRows = (await db.select().from(towerProgress).all())
      .filter((r) => r.seasonId === seasonId)
      .sort((a, b) => b.currentFloor - a.currentFloor || a.updatedAt - b.updatedAt)
      .slice(0, 20)
      .map((r, idx) => ({
        rank: idx + 1,
        telegramId: r.telegramId,
        displayName: nameMap[r.telegramId] || `#${r.telegramId}`,
        floor: r.currentFloor,
      }));

    const nextFloorNum = Math.min(TOTAL_TOWER_FLOORS, currentFloor + 1);
    return {
      seasonId,
      totalFloors: TOTAL_TOWER_FLOORS,
      currentFloor,
      completed: currentFloor >= TOTAL_TOWER_FLOORS,
      nextFloor: currentFloor < TOTAL_TOWER_FLOORS ? getTowerFloorDef(nextFloorNum) : null,
      leaderboard: seasonRows,
    };
  }

  if (action === 'fight') {
    if (currentFloor >= TOTAL_TOWER_FLOORS) {
      throw new EndpointError(
        'Bravo ! Tu as déjà terminé les 30 étages de la Tour ce mois-ci. Rendez-vous le 1er du mois prochain !',
        { code: 'TOWER_COMPLETED' },
      );
    }

    const playerSlots = input?.playerSlots;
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

    const floorDef = getTowerFloorDef(currentFloor + 1);
    const playerStatMult = 1 + Math.max(0, row.pveLevel - 1) * 0.03;

    const battle = simulateBattle({
      playerSlots,
      enemySlots: floorDef.enemySlots,
      cardsById: CARDS_BY_ID,
      playerStatMult,
      enemyStatMult: floorDef.enemyStatMult,
      seedStr: `tower:${seasonId}:${floorDef.floor}:${tgUser.id}:${nowSec}`,
      twist: floorDef.twist,
    });

    let nextFloorCleared = currentFloor;
    let boostersGained = 0;
    let exclusiveCardId = null;
    let xpGained = 10;

    if (battle.winner === 'player') {
      nextFloorCleared = floorDef.floor;
      boostersGained = floorDef.rewardBoosters;
      xpGained = floorDef.xpReward;

      if (tp) {
        await db
          .update(towerProgress)
          .set({ currentFloor: nextFloorCleared, updatedAt: nowUnixSec() })
          .where(eq(towerProgress.id, progressId))
          .run();
      } else {
        await db
          .insert(towerProgress)
          .values({
            id: progressId,
            telegramId: tgUser.id,
            seasonId,
            currentFloor: nextFloorCleared,
            updatedAt: nowUnixSec(),
          })
          .run();
      }

      if (floorDef.exclusiveCardId) {
        exclusiveCardId = floorDef.exclusiveCardId;
        await grantCardsToUser(tgUser.id, [floorDef.exclusiveCardId]);
      }
    }

    const newPveXp = row.pveXp + xpGained;
    const newPveLevel = 1 + Math.floor(newPveXp / 100);
    const nextBonusBoosters = (row.bonusBoosters || 0) + boostersGained;

    await db
      .update(users)
      .set({
        pveXp: newPveXp,
        pveLevel: newPveLevel,
        bonusBoosters: nextBonusBoosters,
      })
      .where(eq(users.telegramId, tgUser.id))
      .run();

    const updatedBooster = computeBoosterState(booster.energy, booster.lastBoosterAt, nowSec);
    return {
      seasonId,
      floor: floorDef.floor,
      floorTitle: floorDef.title,
      battle,
      rewards: {
        xpGained,
        boostersGained,
        exclusiveCardId,
        firstClear: battle.winner === 'player',
        newPveLevel,
        newPveXp,
      },
      currentFloor: nextFloorCleared,
      nextFloor:
        nextFloorCleared < TOTAL_TOWER_FLOORS ? getTowerFloorDef(nextFloorCleared + 1) : null,
      boosters: {
        energy: updatedBooster.energy,
        maxEnergy: updatedBooster.maxEnergy,
        bonusBoosters: nextBonusBoosters,
        rechargeSeconds: updatedBooster.rechargeSeconds,
        nextBoosterInSeconds: updatedBooster.nextBoosterInSeconds,
      },
    };
  }

  throw new EndpointError('Action Tour inconnue.', { code: 'INVALID_ACTION' });
}

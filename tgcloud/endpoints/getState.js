import { db } from 'sdk';
import { eq } from 'sdk/db';
import { decks, pveProgress } from '../schema.js';
import {
  getOrCreateSyncedUser,
  getUserCollectionMap,
  isInfiniteBoosterUser,
  requireTelegramUser,
} from '../lib/boosters.js';
import { ensureUserDailyReset, getOrInitDailyQuests } from '../lib/quests.js';
import { STORY } from '../lib/story-data.js';

/**
 * Charge l'état complet du joueur (profil, boosters, collection, deck, Histoire, quêtes).
 */
export default async function (_input, ctx) {
  const tgUser = requireTelegramUser(ctx);
  const synced = await getOrCreateSyncedUser(tgUser);
  const row = await ensureUserDailyReset(synced.row);
  const { booster } = synced;

  const { collection, uniqueOwned, totalCopies } = await getUserCollectionMap(tgUser.id);

  // Deck principal (slot 0)
  const deckRow = await db.select().from(decks).where(eq(decks.id, `${tgUser.id}:0`)).get();
  let deck = [];
  if (deckRow?.cardIdsJson) {
    try {
      deck = JSON.parse(deckRow.cardIdsJson);
    } catch {
      deck = [];
    }
  }

  // Équipe de défense asynchrone (5 cartes)
  let defenseTeam = [];
  if (row.defenseDeckJson) {
    try {
      defenseTeam = JSON.parse(row.defenseDeckJson);
    } catch {
      defenseTeam = [];
    }
  }

  // Stages d'Histoire validés
  const clearedRows = await db
    .select()
    .from(pveProgress)
    .where(eq(pveProgress.telegramId, tgUser.id))
    .all();
  const clearedStages = clearedRows.map((r) => r.stageId);

  // Quêtes quotidiennes
  const dailyQuests = await getOrInitDailyQuests(tgUser.id);

  return {
    user: {
      telegramId: row.telegramId,
      username: row.username,
      displayName: row.displayName,
      welcomeClaimed: Boolean(row.welcomeClaimed),
      recycleTokens: row.recycleTokens || 0,
      pveLevel: row.pveLevel,
      pveXp: row.pveXp,
      dailyStoryRuns: isInfiniteBoosterUser(tgUser.id) ? 0 : row.dailyStoryRuns,
      dailyStoryLimit: STORY.dailyStoryLimit,
      storyFaction: row.storyFaction || null,
      storyInstrument: row.storyInstrument || null,
      isDevAdmin: isInfiniteBoosterUser(tgUser.id),
    },
    boosters: {
      energy: isInfiniteBoosterUser(tgUser.id) ? booster.maxEnergy : booster.energy,
      maxEnergy: booster.maxEnergy,
      bonusBoosters: isInfiniteBoosterUser(tgUser.id)
        ? Math.max(99, row.bonusBoosters || 0)
        : row.bonusBoosters || 0,
      rechargeSeconds: booster.rechargeSeconds,
      nextBoosterInSeconds: isInfiniteBoosterUser(tgUser.id) ? null : booster.nextBoosterInSeconds,
    },
    collection,
    uniqueOwned,
    totalCopies,
    deck,
    defenseTeam,
    clearedStages,
    dailyQuests,
    serverTime: new Date().toISOString(),
  };
}

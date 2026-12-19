import { table, integer, text, sql } from 'sdk/db';

/**
 * Table principale des joueurs Joedissey.
 */
export const users = table('users', {
  telegramId: integer('telegram_id').primaryKey(),
  username: text('username'),
  displayName: text('display_name').notNull(),
  boosterEnergy: integer('booster_energy').notNull().default(6),
  bonusBoosters: integer('bonus_boosters').notNull().default(0),
  lastBoosterAt: integer('last_booster_at').notNull(),
  welcomeClaimed: integer('welcome_claimed').notNull().default(0),
  recycleTokens: integer('recycle_tokens').notNull().default(0),
  pveXp: integer('pve_xp').notNull().default(0),
  pveLevel: integer('pve_level').notNull().default(1),
  dailyStoryRuns: integer('daily_story_runs').notNull().default(0),
  storyFaction: text('story_faction'),
  storyInstrument: text('story_instrument'),
  dailyTradesCount: integer('daily_trades_count').notNull().default(0),
  dailyRankedCount: integer('daily_ranked_count').notNull().default(0),
  pvpSeasonPoints: integer('pvp_season_points').notNull().default(0),
  lastDailyReset: text('last_daily_reset'),
  defenseDeckJson: text('defense_deck_json'),
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
});

/**
 * Collection de chaque joueur. Clé composite : `${telegramId}:${cardId}`.
 */
export const userCards = table('user_cards', {
  id: text('id').primaryKey(),
  telegramId: integer('telegram_id').notNull(),
  cardId: text('card_id').notNull(),
  quantity: integer('quantity').notNull().default(1),
  firstObtainedAt: integer('first_obtained_at').notNull().default(sql`(unixepoch())`),
});

/**
 * Decks de 10 cartes uniques. Clé composite : `${telegramId}:${slotIndex}`.
 */
export const decks = table('decks', {
  id: text('id').primaryKey(),
  telegramId: integer('telegram_id').notNull(),
  name: text('name').notNull(),
  cardIdsJson: text('card_ids_json').notNull(),
  slotIndex: integer('slot_index').notNull().default(0),
  updatedAt: integer('updated_at').notNull().default(sql`(unixepoch())`),
});

/**
 * Progression Mode Histoire. Clé composite : `${telegramId}:${stageId}`.
 */
export const pveProgress = table('pve_progress', {
  id: text('id').primaryKey(),
  telegramId: integer('telegram_id').notNull(),
  stageId: text('stage_id').notNull(),
  clearedAt: integer('cleared_at').notNull().default(sql`(unixepoch())`),
});

/**
 * Quêtes quotidiennes plafonnées. Clé composite : `${telegramId}:${date}:${questType}`.
 */
export const dailyQuests = table('daily_quests', {
  id: text('id').primaryKey(),
  telegramId: integer('telegram_id').notNull(),
  date: text('date').notNull(),
  questType: text('quest_type').notNull(),
  progress: integer('progress').notNull().default(0),
  target: integer('target').notNull().default(1),
  claimed: integer('claimed').notNull().default(0),
});

/**
 * Échanges 1 contre 1 entre amis (même rareté, 3/jour max, hors Exclusives 👑).
 */
export const trades = table('trades', {
  id: text('id').primaryKey(),
  fromUserId: integer('from_user_id').notNull(),
  toUserId: integer('to_user_id').notNull(),
  offeredCardId: text('offered_card_id').notNull(),
  requestedCardId: text('requested_card_id').notNull(),
  status: text('status').notNull().default('pending'),
  createdAt: integer('created_at').notNull().default(sql`(unixepoch())`),
});

/**
 * Progression de la Tour Mensuelle (30 étages, reset automatique le 1er du mois).
 * Clé composite : `${telegramId}:${seasonId}` (ex. `123456:2026-12`).
 */
export const towerProgress = table('tower_progress', {
  id: text('id').primaryKey(),
  telegramId: integer('telegram_id').notNull(),
  seasonId: text('season_id').notNull(),
  currentFloor: integer('current_floor').notNull().default(0),
  updatedAt: integer('updated_at').notNull().default(sql`(unixepoch())`),
});

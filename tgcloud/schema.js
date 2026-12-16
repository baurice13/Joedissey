import { table, integer, text, sql } from 'sdk/db';

/**
 * Table principale des joueurs Joedissey.
 */
export const users = table('users', {
  telegramId: integer('telegram_id').primaryKey(),
  username: text('username'),
  displayName: text('display_name').notNull(),
  boosterEnergy: integer('booster_energy').notNull().default(6),
  lastBoosterAt: integer('last_booster_at').notNull(),
  welcomeClaimed: integer('welcome_claimed').notNull().default(0),
  pveXp: integer('pve_xp').notNull().default(0),
  pveLevel: integer('pve_level').notNull().default(1),
  dailyStoryRuns: integer('daily_story_runs').notNull().default(0),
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

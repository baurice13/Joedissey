export type CardRarity = 'common' | 'uncommon' | 'rare' | 'ultra_rare' | 'secret';

export type CardRenderMode = 'standard' | 'fullart';

export type CardCategory =
  | 'member'
  | 'mascot'
  | 'fanfare'
  | 'event'
  | 'place'
  | 'asso'
  | 'prof';

export type CardFamily =
  | 'perq'
  | 'cuivres_gros'
  | 'cuivres_aigus'
  | 'bois'
  | 'joker';

export interface SkillDefinition {
  id: string;
  name: string;
  icon: string;
  shortDesc: string;
  kind: 'active' | 'passive';
  powerCost: number;
}

export interface CardData {
  id: string;
  baseCardId: string;
  setCode: string;
  number: string;
  name: string;
  renderMode: CardRenderMode;
  rarity: CardRarity;
  category: CardCategory;
  infoLine1: string;
  infoLine2: string;
  logo: string;
  family: CardFamily;
  hp: number;
  atk: number;
  spd: number;
  energyCost: number;
  activeSkillId: string | null;
  passiveSkillId: string | null;
  exclusiveSource: string | null;
  powerScore: number;
  thumbPath: string;
  fullPath: string;
  tokenPath: string;
}

export interface CardsCatalog {
  generatedAt: string;
  setCode: string;
  totalCards: number;
  skills: Record<string, SkillDefinition>;
  cards: CardData[];
}

export interface TelegramMeResponse {
  telegramId: number;
  firstName: string;
  lastName: string | null;
  username: string | null;
  displayName: string;
  startParam: string | null;
  serverTime: string;
}

export interface BoosterState {
  energy: number;
  maxEnergy: number;
  bonusBoosters: number;
  rechargeSeconds: number;
  nextBoosterInSeconds: number | null;
}

export interface FormationSlot {
  cardId: string;
  row: 'front' | 'back';
}

export interface DailyQuestItem {
  questType: string;
  label: string;
  progress: number;
  target: number;
  claimed: boolean;
  rewardBoosters: number;
}

export interface PlayerStateResponse {
  user: {
    telegramId: number;
    username: string | null;
    displayName: string;
    welcomeClaimed: boolean;
    recycleTokens: number;
    pveLevel: number;
    pveXp: number;
    dailyStoryRuns: number;
    dailyStoryLimit: number;
    storyFaction?: StoryFactionId | null;
    storyInstrument?: StoryInstrumentId | null;
    isDevAdmin?: boolean;
  };
  boosters: BoosterState;
  collection: Record<string, number>;
  uniqueOwned: number;
  totalCopies: number;
  deck: string[];
  defenseTeam: FormationSlot[];
  clearedStages: string[];
  dailyQuests: DailyQuestItem[];
  serverTime: string;
}

export interface BattleInitialUnit {
  uid: string;
  side: 'player' | 'enemy';
  slotIndex: number;
  row: 'front' | 'back';
  cardId: string;
  name: string;
  maxHp: number;
  energyCost: number;
  activeSkillId: string | null;
  passiveSkillId: string | null;
}

export interface BattleEvent {
  t: number;
  type: 'attack' | 'skill_cast' | 'skill_hit' | 'heal' | 'shield' | 'status' | 'ko';
  source?: string | null;
  target?: string;
  damage?: number;
  shieldAbsorbed?: number;
  amount?: number;
  hp?: number;
  maxHp?: number;
  shield?: number;
  targetEnergy?: number;
  energy?: number;
  skillId?: string | null;
  status?: string;
  durationMs?: number;
}

export interface BattleLog {
  winner: 'player' | 'enemy';
  durationMs: number;
  initialUnits: BattleInitialUnit[];
  events: BattleEvent[];
}

export interface PlayStoryResponse {
  stageId: string;
  battle: BattleLog;
  rewards: {
    xpGained: number;
    boostersGained: number;
    exclusiveCardId: string | null;
    firstClear: boolean;
    newPveLevel: number;
    newPveXp: number;
  };
  boosters: BoosterState;
  dailyStoryRuns: number;
  dailyStoryLimit: number;
  clearedStages: string[];
  dailyQuests: DailyQuestItem[];
}

export type StoryFactionId = 'adr' | 'forum' | 'musics' | 'raid';
export type StoryInstrumentId =
  | 'tenor'
  | 'alto'
  | 'baryton'
  | 'trompette'
  | 'euphonium'
  | 'soubasophone'
  | 'trombone'
  | 'percussions';

export interface StoryDialogueLine {
  speakerId: string;
  speakerName?: string;
  pose?: string;
  side?: 'left' | 'right' | 'center';
  mood?: 'normal' | 'excited' | 'angry' | 'whisper';
  text: string;
}

export interface StoryStageDef {
  id: string;
  number: string;
  title: string;
  speaker: string;
  dialogue: string;
  requiresFaction?: boolean;
  triggersInstrumentQuiz?: boolean;
  intro?: StoryDialogueLine[];
  outro?: StoryDialogueLine[];
  mapPos?: { left: number; top: number };
  enemyStatMult: number;
  xpReward: number;
  firstClearBoosters: number;
  exclusiveCardId: string | null;
  enemySlots: FormationSlot[];
}

export interface StoryChapterDef {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  themeColor?: string;
  mapBgKey?: string;
  stages: StoryStageDef[];
}

export interface StoryCatalog {
  dailyStoryLimit: number;
  chapters: StoryChapterDef[];
}

export interface TradeItem {
  id: string;
  fromUserId: number;
  fromName: string;
  toUserId: number;
  toName: string;
  offeredCardId: string;
  requestedCardId: string;
  status: 'pending' | 'accepted' | 'cancelled';
  createdAt: number;
}

export interface FriendSummary {
  telegramId: number;
  displayName: string;
  username: string | null;
}

export interface PvpOpponent {
  telegramId: number;
  displayName: string;
  username: string | null;
  pvpSeasonPoints: number;
  defenseTeam: FormationSlot[];
}

export interface LeaderboardEntry {
  rank: number;
  telegramId: number;
  displayName: string;
  username: string | null;
  pvpSeasonPoints: number;
}

export interface PvpRoomPlayer {
  telegramId: number;
  displayName: string;
  deck: string[];
  picked: string[];
  formation: '2-3' | '3-2';
}

export interface PvpRoomState {
  roomId: string;
  rev: number;
  status: 'waiting' | 'drafting' | 'finished';
  createdAt: number;
  stepIndex: number;
  turnDeadline: number | null;
  p1: PvpRoomPlayer;
  p2: PvpRoomPlayer | null;
  battle: BattleLog | null;
}

export interface TowerFloorDef {
  floor: number;
  title: string;
  enemyStatMult: number;
  twist: string | null;
  twistLabel: string | null;
  rewardBoosters: number;
  exclusiveCardId: string | null;
  xpReward: number;
  enemySlots: FormationSlot[];
}

export interface TowerOverviewResponse {
  seasonId: string;
  totalFloors: number;
  currentFloor: number;
  completed: boolean;
  nextFloor: TowerFloorDef | null;
  leaderboard: Array<{
    rank: number;
    telegramId: number;
    displayName: string;
    floor: number;
  }>;
}

export interface DrawnCardResult {
  cardId: string;
  rarity: CardRarity;
  isNew: boolean;
  newQuantity: number;
}

export interface OpenBoosterResponse {
  cards: DrawnCardResult[];
  boosters: BoosterState;
  uniqueOwned: number;
  totalCopies: number;
  deck?: string[];
  defenseTeam?: FormationSlot[];
}


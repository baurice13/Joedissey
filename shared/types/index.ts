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

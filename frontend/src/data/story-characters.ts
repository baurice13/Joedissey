import type { StoryDialogueLine, StoryFactionId } from '../../../shared/types';
import sceneLayoutsRaw from './scene-layouts.json';

export type CharacterVisualKind = 'cutout' | 'photo' | 'narrator';

export interface StoryCharacterDef {
  id: string;
  name: string;
  kind: CharacterVisualKind;
  accentColor: string;
  defaultSide: 'left' | 'right' | 'center';
  /** Personnage humain dessiné en plein-pied (ratio vertical fin) -> agrandi et posé plus bas derrière la boîte */
  tall?: boolean;
  /** Ne pas retourner en miroir à gauche (ex. Le Chigre qui a déjà ses propres poses gauche/droite) */
  noFlip?: boolean;
  /** Poses dessinées locales (/ui/...) */
  poses?: Record<string, string>;
  /** Carte du catalogue utilisée en fallback photo tant qu'un portrait dédié n'existe pas */
  fallbackCardId?: string;
}

export interface StoryFactionMeta {
  id: StoryFactionId;
  name: string;
  shortName: string;
  tagline: string;
  welcomeLine: string;
  accentColor: string;
}

export const STORY_FACTIONS: Record<StoryFactionId, StoryFactionMeta> = {
  adr: {
    id: 'adr',
    name: "L'ADR",
    shortName: 'ADR',
    tagline: 'Ambiance résidence & vie du campus',
    welcomeLine: 'Viens, on a plein de seaux de vomi à remplir ce soir.',
    accentColor: '#ff6b6b',
  },
  forum: {
    id: 'forum',
    name: 'Le Forum',
    shortName: 'Forum',
    tagline: 'Costards, stands et gros événements',
    welcomeLine: 'Prends-toi un verre de champagne, il reste encore plein de bouteilles au frigo.',
    accentColor: '#4dabf7',
  },
  musics: {
    id: 'musics',
    name: 'Musics',
    shortName: 'Musics',
    tagline: 'Concerts, scènes et sono à fond',
    welcomeLine: 'Mec, viens écouter notre jam, elle est trop cool.',
    accentColor: '#cc5de8',
  },
  raid: {
    id: 'raid',
    name: 'Le RAID',
    shortName: 'RAID',
    tagline: 'Sport extrême, boue et dépassement',
    welcomeLine: "On va commencer cette rentrée par une petite réunion générale, tu vas voir c'est trop bien.",
    accentColor: '#51cf66',
  },
};

const FACTION_ORDER: StoryFactionId[] = ['adr', 'forum', 'musics', 'raid'];

/**
 * Retourne 2 autres assos distinctes de celle du joueur pour les rencontres "asso random" (Stages 1-4 et 1-6).
 */
export function getRandomOtherFactions(
  playerFaction: StoryFactionId | null | undefined,
): [StoryFactionMeta, StoryFactionMeta] {
  const others = FACTION_ORDER.filter((id) => id !== playerFaction);
  return [STORY_FACTIONS[others[0] || 'forum'], STORY_FACTIONS[others[1] || 'raid']];
}

export function formatStoryText(
  text: string,
  playerFaction: StoryFactionId | null | undefined,
): string {
  const factionMeta = playerFaction ? STORY_FACTIONS[playerFaction] : STORY_FACTIONS.adr;
  const main = playerFaction ? factionMeta.name : 'ton asso de parrainage';
  const [r1, r2] = getRandomOtherFactions(playerFaction);
  return text
    .replace(/\{ASSO\}/g, main)
    .replace(/\{ASSO_WELCOME\}/g, factionMeta.welcomeLine)
    .replace(/\{ASSO_RANDOM_1\}/g, r1.name)
    .replace(/\{ASSO_RANDOM_2\}/g, r2.name);
}

export function resolveStageLines(
  lines: StoryDialogueLine[] | undefined,
  playerFaction: StoryFactionId | null | undefined,
): StoryDialogueLine[] {
  if (!lines || lines.length === 0) return [];
  const [r1, r2] = getRandomOtherFactions(playerFaction);
  return lines.map((line) => {
    let speakerId = line.speakerId;
    if (speakerId === 'faction') {
      speakerId = playerFaction || 'adr';
    } else if (speakerId === 'random_asso_1') {
      speakerId = r1.id;
    } else if (speakerId === 'random_asso_2') {
      speakerId = r2.id;
    }
    return {
      ...line,
      speakerId,
      speakerName: line.speakerName ? formatStoryText(line.speakerName, playerFaction) : undefined,
      text: formatStoryText(line.text, playerFaction),
    };
  });
}

type LayoutsWithExtras = {
  portraits?: Record<string, string>;
  storyMaps?: Record<string, { bgSrc: string; width: number; height: number }>;
};

const layoutsExtras = sceneLayoutsRaw as unknown as LayoutsWithExtras;

export const STORY_CHARACTERS: Record<string, StoryCharacterDef> = {
  chigre: {
    id: 'chigre',
    name: 'Le Chigre',
    kind: 'cutout',
    noFlip: true,
    accentColor: '#f6c927',
    defaultSide: 'left',
    poses: {
      left: '/ui/mascot-chigre-gauche.webp',
      right: '/ui/mascot-chigre-droite.webp',
      mischievous: '/ui/mascot-chigre-malicieux.webp',
    },
    fallbackCardId: 'BAJ-005',
  },
  babaj: {
    id: 'babaj',
    name: 'Babaj',
    kind: 'cutout',
    accentColor: '#ffbe3b',
    defaultSide: 'right',
    fallbackCardId: 'BAJ-004',
  },
  pcs: {
    id: 'pcs',
    name: 'Le PCS (Choixpeau)',
    kind: 'cutout',
    tall: true,
    accentColor: '#ffd43b',
    defaultSide: 'left',
    poses: {
      default: '/ui/portrait-pcs.webp',
    },
    fallbackCardId: 'BAJ-022',
  },
  adr: {
    id: 'adr',
    name: "L'ADR",
    kind: 'cutout',
    tall: true,
    accentColor: '#ff6b6b',
    defaultSide: 'right',
    poses: {
      fille: '/ui/portrait-fille_adr.webp',
      mec: '/ui/portrait-mec_adr.webp',
    },
    fallbackCardId: 'BAJ-008',
  },
  forum: {
    id: 'forum',
    name: 'Le Forum',
    kind: 'cutout',
    tall: true,
    accentColor: '#4dabf7',
    defaultSide: 'right',
    poses: {
      fille: '/ui/portrait-fille_forum.webp',
      mec: '/ui/portrait-mec_forum.webp',
    },
    fallbackCardId: 'BAJ-013',
  },
  musics: {
    id: 'musics',
    name: 'Musics',
    kind: 'cutout',
    tall: true,
    accentColor: '#cc5de8',
    defaultSide: 'right',
    poses: {
      fille: '/ui/portrait-fille_musics.webp',
      mec: '/ui/portrait-mec_musics.webp',
    },
    fallbackCardId: 'BAJ-018',
  },
  raid: {
    id: 'raid',
    name: 'Le RAID',
    kind: 'cutout',
    tall: true,
    accentColor: '#51cf66',
    defaultSide: 'right',
    poses: {
      fille: '/ui/portrait-fille_raid.webp',
      mec: '/ui/portrait-mec_raid.webp',
    },
    fallbackCardId: 'BAJ-016',
  },
  hyris: {
    id: 'hyris',
    name: 'Hyris',
    kind: 'cutout',
    tall: true,
    accentColor: '#748ffc',
    defaultSide: 'right',
    poses: {
      fille: '/ui/portrait-fille_hyris.webp',
      mec: '/ui/portrait-mec_hyris.webp',
    },
    fallbackCardId: 'BAJ-012',
  },
  mec_bourre: {
    id: 'mec_bourre',
    name: 'Mec Bourré du Nano',
    kind: 'cutout',
    tall: true,
    accentColor: '#ff922b',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-mec_bourre.webp',
    },
    fallbackCardId: 'BAJ-015',
  },
  orgas_wei: {
    id: 'orgas_wei',
    name: 'Orgas du WEI',
    kind: 'cutout',
    tall: true,
    accentColor: '#ff8787',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-fille_2.webp',
      mec: '/ui/portrait-mec_1.webp',
    },
    fallbackCardId: 'BAJ-022',
  },
  weiose: {
    id: 'weiose',
    name: 'La WEIose',
    kind: 'cutout',
    accentColor: '#94d82d',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-weiose.webp',
    },
    fallbackCardId: 'BAJ-017',
  },
  virginie_marchal: {
    id: 'virginie_marchal',
    name: 'Virginie Marchal',
    kind: 'cutout',
    tall: true,
    accentColor: '#f06595',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-fille_2.webp',
    },
    fallbackCardId: 'BAJ-021',
  },
  reveil: {
    id: 'reveil',
    name: 'Ton Réveil (7h00)',
    kind: 'cutout',
    accentColor: '#ff6b6b',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-horloge.webp',
    },
    fallbackCardId: 'BAJ-008',
  },
  amphi_plein: {
    id: 'amphi_plein',
    name: 'Amphi Plein',
    kind: 'cutout',
    tall: true,
    accentColor: '#748ffc',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-fille_1.webp',
      mec: '/ui/portrait-mec_1.webp',
    },
    fallbackCardId: 'BAJ-017',
  },
  john_cagnol: {
    id: 'john_cagnol',
    name: 'John Cagnol (CIP)',
    kind: 'cutout',
    tall: true,
    accentColor: '#5c7cfa',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-cagnol.webp',
    },
    fallbackCardId: 'BAJ-016',
  },
  crous: {
    id: 'crous',
    name: 'Le CROUS',
    kind: 'cutout',
    tall: true,
    accentColor: '#ffa94d',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-mec_1.webp',
    },
    fallbackCardId: 'BAJ-015',
  },
  sport_cs: {
    id: 'sport_cs',
    name: 'Inscription Sport',
    kind: 'cutout',
    tall: true,
    accentColor: '#51cf66',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-fille_1.webp',
    },
    fallbackCardId: 'BAJ-013',
  },
  ennui: {
    id: 'ennui',
    name: "L'Ennui",
    kind: 'cutout',
    tall: true,
    accentColor: '#adb5bd',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-mec_1.webp',
    },
    fallbackCardId: 'BAJ-012',
  },
  annie_leveil: {
    id: 'annie_leveil',
    name: 'Annie Leveil (APP/API)',
    kind: 'cutout',
    tall: true,
    accentColor: '#cc5de8',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-annie_levey.webp',
    },
    fallbackCardId: 'BAJ-021',
  },
  admin_cs: {
    id: 'admin_cs',
    name: 'Aline Faes (Admin CS)',
    kind: 'cutout',
    tall: true,
    accentColor: '#868e96',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-aline_faes.webp',
    },
    fallbackCardId: 'BAJ-022',
  },
  soubiran: {
    id: 'soubiran',
    name: 'Soubiran (Directeur)',
    kind: 'cutout',
    tall: true,
    accentColor: '#ffd43b',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-souby.webp',
    },
    fallbackCardId: 'BAJ-022',
  },
  outlook: {
    id: 'outlook',
    name: 'Outlook (Mailing List)',
    kind: 'cutout',
    accentColor: '#339af0',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-outlook.webp',
    },
    fallbackCardId: 'BAJ-017',
  },
  pupitres: {
    id: 'pupitres',
    name: 'Les Pupitres',
    kind: 'cutout',
    tall: true,
    accentColor: '#fcc419',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-fille_2.webp',
    },
    fallbackCardId: 'BAJ-009',
  },
  labyrinthe_salle: {
    id: 'labyrinthe_salle',
    name: 'Le Bâtiment',
    kind: 'cutout',
    tall: true,
    accentColor: '#adb5bd',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-mec_1.webp',
    },
    fallbackCardId: 'BAJ-012',
  },
  autre_1a: {
    id: 'autre_1a',
    name: 'Un Autre 1A',
    kind: 'cutout',
    tall: true,
    accentColor: '#ff922b',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-mec_1.webp',
      fille: '/ui/portrait-fille_1.webp',
    },
    fallbackCardId: 'BAJ-013',
  },
  partition: {
    id: 'partition',
    name: 'La Partition',
    kind: 'cutout',
    accentColor: '#ffe066',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-tableau_note.webp',
    },
    fallbackCardId: 'BAJ-018',
  },
  cacophonie: {
    id: 'cacophonie',
    name: 'La Cacophonie',
    kind: 'cutout',
    tall: true,
    accentColor: '#ff6b6b',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-fille_1.webp',
    },
    fallbackCardId: 'BAJ-008',
  },
  apero_3dkr: {
    id: 'apero_3dkr',
    name: 'Le 3DKR',
    kind: 'cutout',
    tall: true,
    accentColor: '#ff8c42',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-mec_1.webp',
    },
    fallbackCardId: 'BAJ-019',
  },
  turnup: {
    id: 'turnup',
    name: 'La Piste de Danse',
    kind: 'cutout',
    tall: true,
    accentColor: '#da77f2',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-fille_2.webp',
    },
    fallbackCardId: 'BAJ-020',
  },
  vieux_banda: {
    id: 'vieux_banda',
    name: 'Un Vieux de la Banda',
    kind: 'cutout',
    tall: true,
    accentColor: '#a9e34b',
    defaultSide: 'right',
    poses: {
      default: '/ui/portrait-mec_1.webp',
    },
    fallbackCardId: 'BAJ-004',
  },
  faux_chigre: {
    id: 'faux_chigre',
    name: 'Faux Chigre',
    kind: 'cutout',
    accentColor: '#e03131',
    defaultSide: 'right',
    poses: {
      p4: '/ui/portrait-faux_prophette4.webp',
      p1: '/ui/portrait-faux_prophette1.webp',
      p2: '/ui/portrait-faux_prophette2.webp',
      p3: '/ui/portrait-faux_prophette3.webp',
      bb86: '/ui/portrait-faux_prophette_bb86.webp',
    },
    fallbackCardId: 'BAJ-005',
  },
  amphi: {
    id: 'amphi',
    name: 'Amphi Eiffel 8h15',
    kind: 'photo',
    accentColor: '#748ffc',
    defaultSide: 'right',
    fallbackCardId: 'BAJ-017',
  },
  trombone: {
    id: 'trombone',
    name: 'Trombone à Coulisse',
    kind: 'photo',
    accentColor: '#fcc419',
    defaultSide: 'right',
    fallbackCardId: 'BAJ-009',
  },
  prof_analyse: {
    id: 'prof_analyse',
    name: "Prof d'Analyse",
    kind: 'photo',
    accentColor: '#9775fa',
    defaultSide: 'right',
    fallbackCardId: 'BAJ-021',
  },
  chef_fanfare: {
    id: 'chef_fanfare',
    name: 'Chef de Fanfare',
    kind: 'photo',
    accentColor: '#f59f00',
    defaultSide: 'right',
    fallbackCardId: 'BAJ-016',
  },
  bandajoe: {
    id: 'bandajoe',
    name: "La Band'à Joe",
    kind: 'photo',
    accentColor: '#ffd43b',
    defaultSide: 'right',
    fallbackCardId: 'BAJ-007',
  },
  narrator: {
    id: 'narrator',
    name: 'Narrateur',
    kind: 'narrator',
    accentColor: '#d9ccb4',
    defaultSide: 'center',
  },
  player: {
    id: 'player',
    name: 'Toi',
    kind: 'narrator',
    accentColor: '#d0ebff',
    defaultSide: 'center',
  },
};

export function resolveCharacterVisual(
  speakerId: string,
  pose?: string,
  getCardFullUrl?: (cardId: string) => string | null,
): { src: string | null; kind: CharacterVisualKind; def: StoryCharacterDef } {
  const def = STORY_CHARACTERS[speakerId] || {
    id: speakerId,
    name: speakerId,
    kind: 'photo' as const,
    accentColor: '#f6c927',
    defaultSide: 'right' as const,
  };

  if (def.kind === 'narrator') {
    return { src: null, kind: 'narrator', def };
  }

  const portraits = layoutsExtras.portraits || {};
  const poseKey = pose ? `${speakerId}_${pose}` : '';
  if (poseKey && portraits[poseKey]) {
    return { src: portraits[poseKey], kind: def.kind, def };
  }
  if (portraits[speakerId]) {
    return { src: portraits[speakerId], kind: def.kind, def };
  }

  if (def.poses) {
    const poseSrc = (pose && def.poses[pose]) || def.poses.left || Object.values(def.poses)[0];
    if (poseSrc) {
      return { src: poseSrc, kind: def.kind, def };
    }
  }

  if (def.fallbackCardId && getCardFullUrl) {
    const cardUrl = getCardFullUrl(def.fallbackCardId);
    if (cardUrl) {
      return { src: cardUrl, kind: 'photo', def };
    }
  }

  return { src: null, kind: 'narrator', def };
}

export function getStoryMapBg(mapBgKey?: string): string | null {
  const storyMaps = layoutsExtras.storyMaps || {};
  if (mapBgKey && storyMaps[mapBgKey]?.bgSrc) {
    return storyMaps[mapBgKey].bgSrc;
  }
  if (storyMaps.histoire?.bgSrc) {
    return storyMaps.histoire.bgSrc;
  }
  return null;
}

export function getGlobalStoryMapBg(): string | null {
  const storyMaps = layoutsExtras.storyMaps || {};
  return storyMaps.histoire?.bgSrc || null;
}

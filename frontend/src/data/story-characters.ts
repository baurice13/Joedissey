import sceneLayoutsRaw from './scene-layouts.json';

export type CharacterVisualKind = 'cutout' | 'photo' | 'narrator';

export interface StoryCharacterDef {
  id: string;
  name: string;
  kind: CharacterVisualKind;
  accentColor: string;
  defaultSide: 'left' | 'right' | 'center';
  /** Poses dessinées locales (/ui/...) */
  poses?: Record<string, string>;
  /** Carte du catalogue utilisée en fallback photo tant qu'un portrait dédié n'existe pas dans assets-raw/portrait-<id>.png */
  fallbackCardId?: string;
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
  bde: {
    id: 'bde',
    name: 'BDE Intégration',
    kind: 'photo',
    accentColor: '#ff6b6b',
    defaultSide: 'right',
    fallbackCardId: 'BAJ-022',
  },
  grosse_caisse: {
    id: 'grosse_caisse',
    name: 'Grosse Caisse Solo',
    kind: 'photo',
    accentColor: '#ff922b',
    defaultSide: 'right',
    fallbackCardId: 'BAJ-008',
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
};

/**
 * Résout la source visuelle d'un personnage :
 * 1. Portrait dédié généré depuis assets-raw/portrait-<id>(-<pose>).png (auto-détecté dans scene-layouts.json)
 * 2. Pose déclarée dans STORY_CHARACTERS (ex. les 3 poses du Chigre)
 * 3. Fallback sur l'image de carte du catalogue (style photo polaroid)
 */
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
      // Tant qu'un perso cutout (ex. Babaj) n'a pas son dessin détouré, on l'affiche en cadre photo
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

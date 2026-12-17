/**
 * Répliques 1 par 1 du tutoriel d'arrivée Joedissey (Le Chigre solo).
 * Architecture modulaire : pour allonger ou modifier les textes,
 * il suffit d'éditer les entrées de ONBOARDING_STEPS.
 */

export type OnboardingLocationTab = 'bureau' | 'chambre' | 'coloc' | 'monde';
export type ChigrePose = 'gauche' | 'droite' | 'malicieux';

export interface OnboardingStep {
  id: string;
  /** Onglet affiché bien visible derrière la boîte de dialogue */
  targetTab: OnboardingLocationTab;
  /** Sous-onglet du Bureau si targetTab === 'bureau' */
  targetBureauSubTab?: 'classeur' | 'deck';
  /** Pose du Chigre : gauche & malicieux → toujours à gauche ; droite → toujours à droite */
  pose: ChigrePose;
  /** Position verticale du bloc dialogue ('bottom' par défaut, 'top' pour dégager le bas de la scène) */
  position?: 'top' | 'bottom';
  text: string;
  /** Texte alternatif si c'est l'étape finale et que le joueur n'a pas encore son Pack de Bienvenue */
  textIfWelcomeAvailable?: string;
  /** Si true et !welcomeClaimed, le bouton final ouvre directement le Pack de Bienvenue */
  triggerWelcomePack?: boolean;
  nextLabel?: string;
}

export const CHIGRE_POSE_SRC: Record<ChigrePose, string> = {
  gauche: '/ui/mascot-chigre-gauche.webp',
  droite: '/ui/mascot-chigre-droite.webp',
  malicieux: '/ui/mascot-chigre-malicieux.webp',
};

/** Règle stricte : gauche & malicieux toujours à gauche, droite toujours à droite */
export function getChigreSide(pose: ChigrePose): 'left' | 'right' {
  return pose === 'droite' ? 'right' : 'left';
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'welcome-1',
    targetTab: 'chambre',
    pose: 'gauche',
    text: 'Salut jeune Bajicien ! C’est Chigre, le vrai ! Bienvenue dans Joedissey, le TCG de la Band’à Joe !',
  },
  {
    id: 'welcome-2',
    targetTab: 'chambre',
    pose: 'malicieux',
    text: 'Je suis ton guide aujourd’hui et je vais te présenter les 4 menus principaux du jeu. Promis, c’est pas un tunnel !',
  },
  {
    id: 'chambre-1',
    targetTab: 'chambre',
    pose: 'droite',
    position: 'top',
    text: 'Ici c’est Ta Chambre ! Tape sur le Carton sur ton lit pour ouvrir tes boosters gratuits (1 toutes les 2h, jusqu’à 6 stockés).',
  },
  {
    id: 'chambre-2',
    targetTab: 'chambre',
    pose: 'gauche',
    text: 'Et le Tableau blanc au mur te donne des quêtes du jour pour gagner jusqu’à 3 boosters bonus !',
    nextLabel: 'Voir le Bureau →',
  },
  {
    id: 'bureau-1',
    targetTab: 'bureau',
    targetBureauSubTab: 'classeur',
    pose: 'droite',
    text: 'Bienvenue au Bureau ! Dans le Classeur, maintiens l’icône d’une carte pour lire son pouvoir, ou touche-la pour recycler tes doublons en jetons.',
  },
  {
    id: 'bureau-2',
    targetTab: 'bureau',
    targetBureauSubTab: 'deck',
    pose: 'gauche',
    text: 'Et dans l’onglet Deck, tu composes ton équipe de 10 cartes uniques + ta défense de 5 cartes pour les combats.',
    nextLabel: 'Voir le Monde →',
  },
  {
    id: 'monde-1',
    targetTab: 'monde',
    pose: 'droite',
    text: 'Direction Le Monde pour le solo ! Avant chaque combat, tu choisis 5 cartes de ton deck (2 devant / 3 derrière ou 3 / 2) et ça fight en auto.',
  },
  {
    id: 'monde-2',
    targetTab: 'monde',
    pose: 'malicieux',
    text: 'L’Histoire te fait grimper de niveau avec des récompenses, et la Tour t’offre 30 étages de défis renouvelés chaque mois !',
    nextLabel: 'Voir le 3DKR →',
  },
  {
    id: 'coloc-1',
    targetTab: 'coloc',
    pose: 'gauche',
    position: 'top',
    text: 'Et voilà le 3DKR ! Touche le Tapis sur la table pour défier tes potes en PvP ou lancer un Draft en direct par lien Telegram.',
  },
  {
    id: 'coloc-2',
    targetTab: 'coloc',
    pose: 'malicieux',
    position: 'top',
    text: 'Le vieux con sur le canap’ gère les échanges (max 3/jour). Fais attention à lui, il peut te lâcher de sales tunnels !',
    nextLabel: 'Retour Chambre →',
  },
  {
    id: 'outro',
    targetTab: 'chambre',
    pose: 'malicieux',
    text: 'Et voilà, on a fait le tour ! Tape sur le Carton sur ton lit quand tu veux ouvrir tes boosters. À toi de jouer !',
    textIfWelcomeAvailable:
      'Et voilà, on a fait le tour ! Je t’ai mis de côté un Pack de Bienvenue de 10 cartes — et je te prépare même ton 1er deck avec !',
    triggerWelcomePack: true,
    nextLabel: 'C’est parti !',
  },
];

/**
 * Répliques 1 par 1 du tutoriel d'arrivée Joedissey (style visual novel).
 * Architecture modulaire : pour allonger ou détailler le tuto après le bêta-test,
 * il suffit d'ajouter ou modifier des répliques dans ONBOARDING_STEPS.
 */

export type OnboardingSpeaker = 'babaj' | 'chigre';
export type OnboardingLocationTab = 'bureau' | 'chambre' | 'coloc' | 'monde';
export type MascotPose =
  | 'babaj-happy'
  | 'babaj-point'
  | 'chigre-derp'
  | 'chigre-excited';

export interface OnboardingStep {
  id: string;
  /** Onglet affiché bien visible derrière la boîte de dialogue */
  targetTab: OnboardingLocationTab;
  /** Sous-onglet du Bureau si targetTab === 'bureau' */
  targetBureauSubTab?: 'classeur' | 'deck';
  /** Étiquette du lieu en haut de la boîte */
  locationLabel: string;
  speaker: OnboardingSpeaker;
  /** Pose de la mascotte (utilisera /ui/mascot-<pose>.webp dès que dessiné) */
  pose: MascotPose;
  text: string;
  /** Si true et que le Pack de Bienvenue n'a pas encore été réclamé, propose le bouton d'ouverture */
  triggerWelcomePack?: boolean;
  nextLabel?: string;
}

export const ONBOARDING_SPEAKERS: Record<
  OnboardingSpeaker,
  { name: string; emoji: string; side: 'left' | 'right'; fallbackTokenPath: string; accent: string }
> = {
  babaj: {
    name: 'Babaj',
    emoji: '🐝',
    side: 'left',
    fallbackTokenPath: 'token/BAJ-005.webp',
    accent: '#d99b00',
  },
  chigre: {
    name: 'Le Chigre',
    emoji: '🐯',
    side: 'right',
    fallbackTokenPath: 'token/BAJ-004.webp',
    accent: '#d64545',
  },
};

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'welcome-1',
    targetTab: 'chambre',
    locationLabel: 'Ta Chambre',
    speaker: 'babaj',
    pose: 'babaj-happy',
    text: 'Salut jeune fanfaron ! Bienvenue dans Joedissey, le jeu de cartes de la Band’à Joe !',
  },
  {
    id: 'welcome-2',
    targetTab: 'chambre',
    locationLabel: 'Ta Chambre',
    speaker: 'chigre',
    pose: 'chigre-derp',
    text: 'On te fait le tour express de tes 4 lieux en 30 secondes — promis, c’est plus court qu’un amphi de 8h15 !',
  },
  {
    id: 'chambre-1',
    targetTab: 'chambre',
    locationLabel: '1/4 · Ta Chambre',
    speaker: 'babaj',
    pose: 'babaj-point',
    text: 'Ici c’est Ta Chambre ! Touche le Carton sur ton lit pour ouvrir tes boosters gratuits (1 toutes les 2h, max 6 stockés).',
  },
  {
    id: 'chambre-2',
    targetTab: 'chambre',
    locationLabel: '1/4 · Ta Chambre',
    speaker: 'chigre',
    pose: 'chigre-excited',
    text: 'Et le Tableau blanc au mur te file des quêtes rapides pour gratter des boosters bonus ! Tiens, commence par ton cadeau de bienvenue :',
    triggerWelcomePack: true,
    nextLabel: 'Aller au Bureau →',
  },
  {
    id: 'bureau-1',
    targetTab: 'bureau',
    targetBureauSubTab: 'deck',
    locationLabel: '2/4 · Le Bureau',
    speaker: 'babaj',
    pose: 'babaj-happy',
    text: 'Voici ton Bureau ! On t’a déjà préparé ton 1er deck de 10 cartes avec ton Pack de Bienvenue — tu pourras le modifier ici quand tu veux.',
  },
  {
    id: 'bureau-2',
    targetTab: 'bureau',
    targetBureauSubTab: 'classeur',
    locationLabel: '2/4 · Le Bureau',
    speaker: 'chigre',
    pose: 'chigre-derp',
    text: 'Dans ton Classeur, maintiens l’icône d’une carte pour lire son pouvoir, ou touche-la pour recycler tes doublons en jetons !',
    nextLabel: 'Voir le Monde →',
  },
  {
    id: 'monde-1',
    targetTab: 'monde',
    locationLabel: '3/4 · Le Monde',
    speaker: 'babaj',
    pose: 'babaj-point',
    text: 'Direction Le Monde pour les combats solo ! Tu choisis 5 cartes de ton deck (2 devant / 3 derrière ou 3 / 2) et le combat se lance en auto.',
  },
  {
    id: 'monde-2',
    targetTab: 'monde',
    locationLabel: '3/4 · Le Monde',
    speaker: 'chigre',
    pose: 'chigre-excited',
    text: 'L’Histoire te fait grimper de niveau avec des récompenses, et la Tour t’offre 30 étages de défis qui reset chaque mois !',
    nextLabel: 'Voir le 3DKR →',
  },
  {
    id: 'coloc-1',
    targetTab: 'coloc',
    locationLabel: '4/4 · Le 3DKR',
    speaker: 'babaj',
    pose: 'babaj-happy',
    text: 'Et enfin, le 3DKR ! Touche le Tapis de jeu sur la table pour défier tes potes en PvP ou en Draft en direct par lien Telegram.',
  },
  {
    id: 'coloc-2',
    targetTab: 'coloc',
    locationLabel: '4/4 · Le 3DKR',
    speaker: 'chigre',
    pose: 'chigre-excited',
    text: 'Le pote sur le canapé gère les échanges 1 contre 1 (3/jour). Par contre… touche pas aux canettes sur la table ! 👀',
    nextLabel: '🎺 C’est parti !',
  },
];

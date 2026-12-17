/**
 * Répliques 1 par 1 du tutoriel d'arrivée Joedissey (Le Chigre solo).
 * Architecture modulaire : pour allonger ou détailler le tuto après le bêta-test,
 * il suffit d'ajouter ou modifier des répliques dans ONBOARDING_STEPS.
 */

export type OnboardingLocationTab = 'bureau' | 'chambre' | 'coloc' | 'monde';
export type ChigrePose = 'gauche' | 'droite' | 'malicieux';

export interface OnboardingStep {
  id: string;
  /** Onglet affiché bien visible derrière la boîte de dialogue */
  targetTab: OnboardingLocationTab;
  /** Sous-onglet du Bureau si targetTab === 'bureau' */
  targetBureauSubTab?: 'classeur' | 'deck';
  /** Étiquette du lieu en haut de la boîte */
  locationLabel: string;
  /** Pose du Chigre (/ui/mascot-chigre-<pose>.webp) */
  pose: ChigrePose;
  /** Côté où placer Le Chigre derrière la boîte */
  side: 'left' | 'right';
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

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'welcome-1',
    targetTab: 'chambre',
    locationLabel: 'Ta Chambre',
    pose: 'gauche',
    side: 'left',
    text: 'Salut jeune fanfaron ! Moi c’est Le Chigre. Bienvenue dans Joedissey, le jeu de cartes de la Band’à Joe !',
  },
  {
    id: 'welcome-2',
    targetTab: 'chambre',
    locationLabel: 'Ta Chambre',
    pose: 'malicieux',
    side: 'right',
    text: 'Je te fais le tour express de tes 4 lieux en 30 secondes — promis, c’est plus court qu’un amphi de 8h15 !',
  },
  {
    id: 'chambre-1',
    targetTab: 'chambre',
    locationLabel: '1/4 · Ta Chambre',
    pose: 'droite',
    side: 'left',
    text: 'Ici c’est Ta Chambre ! Touche le Carton sur ton lit pour ouvrir tes boosters gratuits (1 toutes les 2h, jusqu’à 6 stockés).',
  },
  {
    id: 'chambre-2',
    targetTab: 'chambre',
    locationLabel: '1/4 · Ta Chambre',
    pose: 'gauche',
    side: 'left',
    text: 'Et le Tableau blanc au mur te file des quêtes du jour pour gratter jusqu’à 3 boosters bonus !',
    nextLabel: 'Voir le Bureau →',
  },
  {
    id: 'bureau-1',
    targetTab: 'bureau',
    targetBureauSubTab: 'classeur',
    locationLabel: '2/4 · Le Bureau',
    pose: 'droite',
    side: 'right',
    text: 'Bienvenue au Bureau ! Dans le Classeur, maintiens l’icône d’une carte pour lire son pouvoir, ou touche-la pour recycler tes doublons en jetons.',
  },
  {
    id: 'bureau-2',
    targetTab: 'bureau',
    targetBureauSubTab: 'deck',
    locationLabel: '2/4 · Le Bureau',
    pose: 'gauche',
    side: 'left',
    text: 'Et dans l’onglet Deck, tu composes ton équipe de 10 cartes uniques + ta défense de 5 cartes pour les combats.',
    nextLabel: 'Voir le Monde →',
  },
  {
    id: 'monde-1',
    targetTab: 'monde',
    locationLabel: '3/4 · Le Monde',
    pose: 'droite',
    side: 'left',
    text: 'Direction Le Monde pour le solo ! Avant chaque combat, tu choisis 5 cartes de ton deck (2 devant / 3 derrière ou 3 / 2) et ça bastonne en auto.',
  },
  {
    id: 'monde-2',
    targetTab: 'monde',
    locationLabel: '3/4 · Le Monde',
    pose: 'malicieux',
    side: 'right',
    text: 'L’Histoire te fait grimper de niveau avec des récompenses, et la Tour t’offre 30 étages de défis renouvelés chaque mois !',
    nextLabel: 'Voir le 3DKR →',
  },
  {
    id: 'coloc-1',
    targetTab: 'coloc',
    locationLabel: '4/4 · Le 3DKR',
    pose: 'gauche',
    side: 'left',
    text: 'Et voilà le 3DKR ! Touche le Tapis sur la table pour défier tes potes en PvP ou lancer un Draft en direct par lien Telegram.',
  },
  {
    id: 'coloc-2',
    targetTab: 'coloc',
    locationLabel: '4/4 · Le 3DKR',
    pose: 'malicieux',
    side: 'right',
    text: 'Le pote sur le canapé gère les échanges 1 contre 1 (3/jour). Par contre… touche pas aux canettes sur la table !',
    nextLabel: 'Retour Chambre →',
  },
  {
    id: 'outro',
    targetTab: 'chambre',
    locationLabel: 'Ta Chambre',
    pose: 'malicieux',
    side: 'right',
    text: 'Et voilà, tu connais toute la maison ! Touche le Carton sur ton lit quand tu veux ouvrir tes boosters. À toi de jouer !',
    textIfWelcomeAvailable:
      'Maintenant que tu connais tout, je t’ai mis de côté un Pack de Bienvenue de 10 cartes — et je te prépare même ton 1er deck avec !',
    triggerWelcomePack: true,
    nextLabel: 'C’est parti !',
  },
];

/**
 * Étapes du tutoriel d'arrivée Joedissey (Babaj & Le Chigre).
 * Architecture modulaire : pour allonger ou détailler le tuto après le bêta-test,
 * il suffit d'ajouter ou modifier des entrées dans ONBOARDING_STEPS.
 */

export type OnboardingSpeaker = 'babaj' | 'chigre';
export type OnboardingLocationTab = 'bureau' | 'chambre' | 'coloc' | 'monde';

export interface OnboardingDialogueLine {
  speaker: OnboardingSpeaker;
  text: string;
}

export interface OnboardingBullet {
  icon: string;
  label: string;
  detail: string;
}

export interface OnboardingStep {
  id: string;
  /** Onglet affiché en arrière-plan pendant cette étape */
  targetTab: OnboardingLocationTab;
  /** Sous-onglet du Bureau si targetTab === 'bureau' */
  targetBureauSubTab?: 'classeur' | 'deck';
  badge: string;
  title: string;
  lines: OnboardingDialogueLine[];
  bullets: OnboardingBullet[];
  /** Si true et que le Pack de Bienvenue n'a pas encore été réclamé, propose le bouton d'ouverture */
  triggerWelcomePack?: boolean;
  nextLabel?: string;
}

export const ONBOARDING_SPEAKERS: Record<
  OnboardingSpeaker,
  { name: string; emoji: string; tokenPath: string; accent: string }
> = {
  babaj: {
    name: 'Babaj',
    emoji: '🐝',
    tokenPath: 'token/BAJ-005.webp',
    accent: '#d99b00',
  },
  chigre: {
    name: 'Le Chigre',
    emoji: '🐯',
    tokenPath: 'token/BAJ-004.webp',
    accent: '#d64545',
  },
};

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'welcome',
    targetTab: 'chambre',
    badge: 'Bienvenue',
    title: 'Salut jeune fanfaron !',
    lines: [
      {
        speaker: 'babaj',
        text: 'Bienvenue dans Joedissey ! Ici tu collectionnes les cartes de la Band’à Joe et tu lances des combats 5v5.',
      },
      {
        speaker: 'chigre',
        text: 'On te fait le tour express de tes 4 lieux en 30 secondes — promis, c’est plus court qu’un amphi de 8h15 !',
      },
    ],
    bullets: [
      { icon: '🃏', label: 'Collectionne', detail: 'Ouvre des boosters gratuits et complète ton classeur.' },
      { icon: '⚔️', label: 'Combats 5v5', detail: 'Affronte l’Histoire, la Tour mensuelle et tes potes.' },
    ],
    nextLabel: 'Faire le tour →',
  },
  {
    id: 'chambre',
    targetTab: 'chambre',
    badge: '1 / 4 · Ta Chambre',
    title: 'Ton QG & tes Boosters',
    lines: [
      {
        speaker: 'babaj',
        text: 'Touche les objets lumineux de ta Chambre : le Carton sur ton lit stocke jusqu’à 6 boosters gratuits (1 toutes les 2h).',
      },
      {
        speaker: 'chigre',
        text: 'Et le Tableau blanc te file des quêtes du jour pour gratter des boosters bonus ! Tiens, commence par ton cadeau :',
      },
    ],
    bullets: [
      { icon: '📦', label: 'Carton (lit)', detail: 'Jauge 6/6 gratuite + tes boosters Quêtes/Bonus.' },
      { icon: '📋', label: 'Tableau blanc', detail: 'Quêtes rapides = +3 boosters bonus par jour.' },
    ],
    triggerWelcomePack: true,
    nextLabel: 'Voir le Bureau →',
  },
  {
    id: 'bureau',
    targetTab: 'bureau',
    targetBureauSubTab: 'deck',
    badge: '2 / 4 · Le Bureau',
    title: 'Classeur, Deck & Jetons',
    lines: [
      {
        speaker: 'babaj',
        text: 'Ton 1er deck de 10 cartes a été préparé automatiquement avec ton Pack de Bienvenue ! Tu peux le modifier ici quand tu veux.',
      },
      {
        speaker: 'chigre',
        text: 'Dans le Classeur, maintiens l’icône d’une carte pour lire son pouvoir, ou touche-la pour recycler tes doublons en jetons 🪙 !',
      },
    ],
    bullets: [
      { icon: '📖', label: 'Classeur', detail: 'Toutes tes cartes + recyclage de doublons en jetons.' },
      { icon: '🃏', label: 'Deck (10 cartes)', detail: 'Ta réserve pour les combats + ton équipe de défense.' },
    ],
    nextLabel: 'Voir le Monde →',
  },
  {
    id: 'monde',
    targetTab: 'monde',
    badge: '3 / 4 · Le Monde',
    title: 'Histoire & Tour Mensuelle',
    lines: [
      {
        speaker: 'babaj',
        text: 'C’est ici que tu pars en combat solo ! Choisis 5 cartes de ton deck (2 Avant / 3 Arrière ou 3 / 2) et regarde-les se battre.',
      },
      {
        speaker: 'chigre',
        text: 'L’Histoire te fait grimper en Niveau PvE, et la Tour t’offre 30 étages de défis qui reset le 1er de chaque mois !',
      },
    ],
    bullets: [
      { icon: '🗺️', label: 'Histoire', detail: 'Chapitres à CentraleSupélec + carte Exclusive 👑.' },
      { icon: '🗼', label: 'Tour (30 étages)', detail: 'Twists tous les 5 étages + classement mensuel.' },
    ],
    nextLabel: 'Voir le 3DKR →',
  },
  {
    id: 'coloc',
    targetTab: 'coloc',
    badge: '4 / 4 · Le 3DKR',
    title: 'PvP entre potes & Échanges',
    lines: [
      {
        speaker: 'babaj',
        text: 'Bienvenue à la coloc ! Touche le Tapis de jeu pour défier tes potes (en asynchrone ou en Draft Temps Réel par lien Telegram).',
      },
      {
        speaker: 'chigre',
        text: 'Et le pote sur le canapé gère les échanges 1 contre 1 (3/jour). Par contre, touche pas aux canettes sur la table… 👀',
      },
    ],
    bullets: [
      { icon: '⚔️', label: 'Tapis PvP', detail: 'Combats amicaux, classés ou Draft 10→5 en direct.' },
      { icon: '🤝', label: 'Canapé Social', detail: 'Échange tes doublons 1 contre 1 de même rareté.' },
    ],
    nextLabel: '🎺 C’est parti !',
  },
];

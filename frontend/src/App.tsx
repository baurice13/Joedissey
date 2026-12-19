import React, { useCallback, useEffect, useMemo, useState } from 'react';
import catalogRaw from '../../shared/data/cards.json';
import storyRaw from '../../shared/data/story.json';
import sceneLayoutsRaw from './data/scene-layouts.json';
import type {
  BattleLog,
  CardData,
  CardRarity,
  CardsCatalog,
  DailyQuestItem,
  DrawnCardResult,
  FormationSlot,
  OpenBoosterResponse,
  PlayerStateResponse,
  PlayStoryResponse,
  SkillDefinition,
  StoryCatalog,
  StoryFactionId,
  StoryInstrumentId,
  StoryStageDef,
} from '../../shared/types';
import {
  callServerless,
  getCardImageUrl,
  getTelegramWebApp,
  isInsideTelegram,
} from './api/serverless';
import { BattleReplayModal, type BattleMode } from './components/BattleReplayModal';
import { BoosterOpeningModal } from './components/BoosterOpeningModal';
import { CardTile } from './components/CardTile';
import { InstrumentQuizModal } from './components/InstrumentQuizModal';
import { ColocPanel } from './components/ColocPanel';
import { DeckBuilderPanel } from './components/DeckBuilderPanel';
import { OnboardingOverlay } from './components/OnboardingOverlay';
import { PvpPanel } from './components/PvpPanel';
import { StoryCinematicModal } from './components/StoryCinematicModal';
import { StoryPanel } from './components/StoryPanel';
import { TowerPanel } from './components/TowerPanel';
import { ONBOARDING_STEPS } from './data/onboarding-steps';
import { resolveStageLines } from './data/story-characters';

type LocationTab = 'bureau' | 'chambre' | 'coloc' | 'monde';
type BureauSubTab = 'classeur' | 'deck';
type MondeView = 'hub' | 'histoire' | 'tour';
type OwnershipFilter = 'all' | 'owned' | 'missing';

const catalog = catalogRaw as unknown as CardsCatalog;
const story = storyRaw as unknown as StoryCatalog;
const chambreLayout = sceneLayoutsRaw.chambre;
const colocLayout = sceneLayoutsRaw.coloc;

const CANS_EASTER_EGG_LINES = [
  '🍻 Tchin ! Santé au 3DKR !',
  '🎺 Qui a encore laissé ses canettes sur la table ?!',
  '🐯 Le Chigre approuve cette hydratation.',
  '🐝 Babaj rappelle : un verre d’eau entre deux bières !',
  '🥫 *CLINK* — Le recyclage de canettes bientôt en Phase 5 ?',
  '🎶 +10 % d’ambiance fanfare au 3DKR !',
];
const CARDS_BY_ID: Record<string, CardData> = Object.fromEntries(
  catalog.cards.map((c) => [c.id, c]),
);

const RARITY_TOKEN_VALUE: Record<CardRarity, number> = {
  common: 1,
  uncommon: 3,
  rare: 8,
  ultra_rare: 20,
  secret: 40,
};

const RARITY_FILTERS: Array<{ key: 'all' | CardRarity; label: string }> = [
  { key: 'all', label: 'Toutes' },
  { key: 'common', label: '●' },
  { key: 'uncommon', label: '◆' },
  { key: 'rare', label: '★' },
  { key: 'ultra_rare', label: '★★' },
  { key: 'secret', label: '👑' },
];

function formatShortTimer(totalSec: number | null): string {
  if (totalSec === null || totalSec <= 0) return 'FULL';
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  if (h > 0) return `${h}h${String(m).padStart(2, '0')}`;
  const s = totalSec % 60;
  return `${m}m${String(s).padStart(2, '0')}`;
}

export const App: React.FC = () => {
  // Écran d'accueil par défaut : Ta Chambre (concept1.pdf)
  const [tab, setTab] = useState<LocationTab>('chambre');
  const [bureauSubTab, setBureauSubTab] = useState<BureauSubTab>('classeur');
  const [mondeView, setMondeView] = useState<MondeView>('hub');
  const [pendingPvpRoom, setPendingPvpRoom] = useState<string | null>(null);

  // Overlays / Popups superposés (concept1.pdf)
  const [showQuestsModal, setShowQuestsModal] = useState(false);
  const [showBoostersModal, setShowBoostersModal] = useState(false);
  const [showEventsModal, setShowEventsModal] = useState(false);
  const [showSocialModal, setShowSocialModal] = useState(false);
  const [showPvpModal, setShowPvpModal] = useState(false);
  const [showTokenShop, setShowTokenShop] = useState(false);

  // Tutoriel d'arrivée (Le Chigre)
  const [onboardingStep, setOnboardingStep] = useState<number | null>(null);
  const [onboardingAutoChecked, setOnboardingAutoChecked] = useState(false);

  const [rarityFilter, setRarityFilter] = useState<'all' | CardRarity>('all');
  const [ownershipFilter, setOwnershipFilter] = useState<OwnershipFilter>('all');

  const [state, setState] = useState<PlayerStateResponse | null>(null);
  const [status, setStatus] = useState<'loading' | 'telegram' | 'local' | 'error'>('loading');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  const [countdownSec, setCountdownSec] = useState<number | null>(null);
  const [openingPack, setOpeningPack] = useState<{
    title: string;
    cards: DrawnCardResult[];
  } | null>(null);

  const [activeBattle, setActiveBattle] = useState<{
    stageTitle: string;
    mode: BattleMode;
    battle: BattleLog;
    rewards?: PlayStoryResponse['rewards'];
    pvpSummary?: { winnerLabel: string; subtitle: string };
    outroStage?: StoryStageDef;
    openInstrumentQuiz?: boolean;
  } | null>(null);
  const [storyOutroStage, setStoryOutroStage] = useState<StoryStageDef | null>(null);
  const [showInstrumentQuiz, setShowInstrumentQuiz] = useState(false);

  const [selectedCard, setSelectedCard] = useState<CardData | null>(null);
  const [tokenNotice, setTokenNotice] = useState<string | null>(null);
  const [cansClicks, setCansClicks] = useState(0);
  const [cansToast, setCansToast] = useState<string | null>(null);
  const [heldSkill, setHeldSkill] = useState<{
    card: CardData;
    active: SkillDefinition | null;
    passive: SkillDefinition | null;
  } | null>(null);

  const loadState = useCallback(async () => {
    setErrorMsg(null);
    if (!isInsideTelegram()) {
      setState({
        user: {
          telegramId: 0,
          username: 'dev_preview',
          displayName: 'Fanfaron',
          welcomeClaimed: false,
          recycleTokens: 0,
          pveLevel: 1,
          pveXp: 0,
          dailyStoryRuns: 0,
          dailyStoryLimit: story.dailyStoryLimit,
        },
        boosters: {
          energy: 6,
          maxEnergy: 6,
          bonusBoosters: 1,
          rechargeSeconds: 7200,
          nextBoosterInSeconds: null,
        },
        collection: {},
        uniqueOwned: 0,
        totalCopies: 0,
        deck: [],
        defenseTeam: [],
        clearedStages: [],
        dailyQuests: [
          {
            questType: 'open_booster',
            label: 'Ouvrir 1 booster',
            progress: 0,
            target: 1,
            claimed: false,
            rewardBoosters: 1,
          },
          {
            questType: 'play_story',
            label: 'Jouer 1 combat d’Histoire',
            progress: 0,
            target: 1,
            claimed: false,
            rewardBoosters: 1,
          },
          {
            questType: 'win_story',
            label: 'Gagner 2 combats d’Histoire',
            progress: 0,
            target: 2,
            claimed: false,
            rewardBoosters: 1,
          },
        ],
        serverTime: new Date().toISOString(),
      });
      setCountdownSec(null);
      setStatus('local');
      return;
    }

    try {
      const res = await callServerless<PlayerStateResponse>('getState');
      setState(res);
      setCountdownSec(res.boosters.nextBoosterInSeconds);
      setStatus('telegram');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    const tg = getTelegramWebApp();
    if (tg) {
      tg.ready();
      tg.expand();
      const startParam = tg.initDataUnsafe?.start_param || '';
      if (startParam.startsWith('pvp_')) {
        const code = startParam.slice(4).trim().toUpperCase();
        if (code) {
          setPendingPvpRoom(code);
          setTab('coloc');
          setShowPvpModal(true);
        }
      }
    }
    void loadState();
  }, [loadState]);

  useEffect(() => {
    if (countdownSec === null) return;
    const timer = window.setInterval(() => {
      setCountdownSec((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          void loadState();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdownSec !== null, loadState]);

  // Déclenchement automatique du tutoriel à la 1re ouverture d'un nouveau joueur
  useEffect(() => {
    if (!state || onboardingAutoChecked || pendingPvpRoom) return;
    setOnboardingAutoChecked(true);
    if (!state.user.welcomeClaimed) {
      let alreadyDismissed = false;
      try {
        alreadyDismissed =
          window.localStorage.getItem(`joedissey_onboarding_v1_${state.user.telegramId}`) === '1';
      } catch {
        alreadyDismissed = false;
      }
      if (!alreadyDismissed) {
        setOnboardingStep(0);
      }
    }
  }, [state, onboardingAutoChecked, pendingPvpRoom]);

  // Bascule l'arrière-plan sur le lieu présenté à chaque étape du tutoriel
  useEffect(() => {
    if (onboardingStep === null || openingPack !== null) return;
    const step = ONBOARDING_STEPS[onboardingStep];
    if (!step) return;
    setTab(step.targetTab);
    if (step.targetTab === 'bureau' && step.targetBureauSubTab) {
      setBureauSubTab(step.targetBureauSubTab);
    }
    if (step.targetTab === 'monde') {
      setMondeView('hub');
    }
  }, [onboardingStep, openingPack]);

  const finishOnboarding = useCallback(
    (returnToChambre = true) => {
      if (state) {
        try {
          window.localStorage.setItem(`joedissey_onboarding_v1_${state.user.telegramId}`, '1');
        } catch {
          // ignore storage restrictions
        }
      }
      setOnboardingStep(null);
      if (returnToChambre) {
        setTab('chambre');
      }
    },
    [state],
  );

  const applyDrawToLocalState = (res: OpenBoosterResponse, markWelcome: boolean) => {
    setState((prev) => {
      if (!prev) return prev;
      const nextCollection = { ...prev.collection };
      for (const item of res.cards) {
        nextCollection[item.cardId] = item.newQuantity;
      }
      return {
        ...prev,
        user: {
          ...prev.user,
          welcomeClaimed: markWelcome ? true : prev.user.welcomeClaimed,
        },
        boosters: res.boosters,
        collection: nextCollection,
        uniqueOwned: res.uniqueOwned,
        totalCopies: res.totalCopies,
        deck: res.deck && res.deck.length === 10 ? res.deck : prev.deck,
        defenseTeam:
          res.defenseTeam && res.defenseTeam.length === 5 ? res.defenseTeam : prev.defenseTeam,
      };
    });
    setCountdownSec(res.boosters.nextBoosterInSeconds);
  };

  const handleClaimWelcome = async (fromOnboarding = false) => {
    if (!state || busyAction) return;
    setBusyAction(true);
    setErrorMsg(null);
    try {
      const res = await callServerless<OpenBoosterResponse>('claimWelcomePack');
      applyDrawToLocalState(res, true);
      setShowBoostersModal(false);
      if (fromOnboarding) {
        finishOnboarding(true);
      }
      setOpeningPack({ title: '🎁 Pack de Bienvenue du Chigre', cards: res.cards });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyAction(false);
    }
  };

  const handleOpenBooster = async (source: 'gauge' | 'bonus' = 'gauge') => {
    if (!state || busyAction) return;
    if (source === 'gauge' && state.boosters.energy < 1) return;
    if (source === 'bonus' && (state.boosters.bonusBoosters || 0) < 1) return;
    setBusyAction(true);
    setErrorMsg(null);
    try {
      const res = await callServerless<OpenBoosterResponse>('openBooster', { source });
      applyDrawToLocalState(res, false);
      setShowBoostersModal(false);
      setOpeningPack({
        title: source === 'bonus' ? '🎁 Booster Quête / Bonus' : '🎺 Booster La Band’à Joe',
        cards: res.cards,
      });
      void loadState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyAction(false);
    }
  };

  const handleClaimQuest = async (quest: DailyQuestItem) => {
    if (busyAction || quest.claimed || quest.progress < quest.target) return;
    setBusyAction(true);
    setErrorMsg(null);
    try {
      const res = await callServerless<{
        boosters: PlayerStateResponse['boosters'];
        dailyQuests: DailyQuestItem[];
      }>('claimQuest', { questType: quest.questType });
      setState((prev) =>
        prev ? { ...prev, boosters: res.boosters, dailyQuests: res.dailyQuests } : prev,
      );
      setCountdownSec(res.boosters.nextBoosterInSeconds);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveDeck = async (cardIds: string[], defenseTeam: FormationSlot[]) => {
    setBusyAction(true);
    setErrorMsg(null);
    try {
      const res = await callServerless<{ deck: string[]; defenseTeam: FormationSlot[] }>(
        'saveDeck',
        { cardIds, defenseTeam },
      );
      setState((prev) =>
        prev ? { ...prev, deck: res.deck, defenseTeam: res.defenseTeam } : prev,
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
      throw err;
    } finally {
      setBusyAction(false);
    }
  };

  const handleChooseStoryFaction = async (
    faction: StoryFactionId,
  ): Promise<StoryFactionId> => {
    setBusyAction(true);
    setErrorMsg(null);
    try {
      const res = await callServerless<{ storyFaction: StoryFactionId }>('chooseStoryFaction', {
        faction,
      });
      setState((prev) =>
        prev
          ? {
              ...prev,
              user: { ...prev.user, storyFaction: res.storyFaction },
            }
          : prev,
      );
      return res.storyFaction;
    } catch (err) {
      if (err instanceof Error && err.message === 'OUTSIDE_TELEGRAM') {
        setState((prev) =>
          prev
            ? {
                ...prev,
                user: { ...prev.user, storyFaction: faction },
              }
            : prev,
        );
        return faction;
      }
      throw err;
    } finally {
      setBusyAction(false);
    }
  };

  const handleChooseStoryInstrument = async (
    instrument: StoryInstrumentId,
  ): Promise<void> => {
    setBusyAction(true);
    setErrorMsg(null);
    try {
      const res = await callServerless<{
        storyInstrument: StoryInstrumentId;
        rewardCardId: string | null;
        alreadySet: boolean;
      }>('chooseStoryInstrument', { instrument });
      setState((prev) => {
        if (!prev) return prev;
        const nextCollection = { ...prev.collection };
        if (res.rewardCardId) {
          nextCollection[res.rewardCardId] = (nextCollection[res.rewardCardId] || 0) + 1;
        }
        return {
          ...prev,
          user: { ...prev.user, storyInstrument: res.storyInstrument },
          collection: nextCollection,
          uniqueOwned: Object.keys(nextCollection).length,
          totalCopies: Object.values(nextCollection).reduce((a, b) => a + b, 0),
        };
      });
      setShowInstrumentQuiz(false);
    } catch (err) {
      if (err instanceof Error && err.message === 'OUTSIDE_TELEGRAM') {
        setState((prev) =>
          prev
            ? {
                ...prev,
                user: { ...prev.user, storyInstrument: instrument },
              }
            : prev,
        );
        setShowInstrumentQuiz(false);
        return;
      }
      throw err;
    } finally {
      setBusyAction(false);
    }
  };

  const handleLaunchStoryBattle = async (
    stage: StoryStageDef,
    playerSlots: FormationSlot[],
  ) => {
    setBusyAction(true);
    setErrorMsg(null);
    try {
      const res = await callServerless<PlayStoryResponse>('playStoryStage', {
        stageId: stage.id,
        playerSlots,
      });
      setActiveBattle({
        stageTitle: `${stage.number} · ${stage.title}`,
        mode: 'story',
        battle: res.battle,
        rewards: res.rewards,
        outroStage:
          res.rewards.firstClear && stage.outro && stage.outro.length > 0 ? stage : undefined,
        openInstrumentQuiz:
          res.battle.winner === 'player' &&
          Boolean(stage.triggersInstrumentQuiz) &&
          !state?.user.storyInstrument,
      });
      setState((prev) => {
        if (!prev) return prev;
        const nextCollection = { ...prev.collection };
        if (res.rewards.exclusiveCardId) {
          nextCollection[res.rewards.exclusiveCardId] =
            (nextCollection[res.rewards.exclusiveCardId] || 0) + 1;
        }
        return {
          ...prev,
          user: {
            ...prev.user,
            pveLevel: res.rewards.newPveLevel,
            pveXp: res.rewards.newPveXp,
            dailyStoryRuns: res.dailyStoryRuns,
          },
          boosters: res.boosters,
          collection: nextCollection,
          uniqueOwned: Object.keys(nextCollection).length,
          totalCopies: Object.values(nextCollection).reduce((a, b) => a + b, 0),
          clearedStages: res.clearedStages,
          dailyQuests: res.dailyQuests,
        };
      });
      setCountdownSec(res.boosters.nextBoosterInSeconds);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
      throw err;
    } finally {
      setBusyAction(false);
    }
  };

  const collection = state?.collection ?? {};

  const handleBurnDuplicate = async (card: CardData) => {
    if (busyAction || (collection[card.id] || 0) < 2) return;
    setBusyAction(true);
    setErrorMsg(null);
    setTokenNotice(null);
    try {
      const res = await callServerless<{
        gainedTokens: number;
        recycleTokens: number;
        collection: Record<string, number>;
        uniqueOwned: number;
        totalCopies: number;
      }>('recycleDuplicates', { action: 'burn', cardId: card.id });

      setState((prev) =>
        prev
          ? {
              ...prev,
              user: { ...prev.user, recycleTokens: res.recycleTokens },
              collection: res.collection,
              uniqueOwned: res.uniqueOwned,
              totalCopies: res.totalCopies,
            }
          : prev,
      );
      setTokenNotice(`♻️ +${res.gainedTokens} jeton(s) ! (Total : ${res.recycleTokens} 🪙)`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyAction(false);
    }
  };

  const handleSpendTokens = async (action: 'spendBooster' | 'spendCommon', targetCardId?: string) => {
    if (busyAction) return;
    setBusyAction(true);
    setErrorMsg(null);
    setTokenNotice(null);
    try {
      const res = await callServerless<{
        recycleTokens: number;
        boosters?: PlayerStateResponse['boosters'];
        collection?: Record<string, number>;
        uniqueOwned?: number;
        totalCopies?: number;
      }>('recycleDuplicates', { action, targetCardId });

      setState((prev) =>
        prev
          ? {
              ...prev,
              user: { ...prev.user, recycleTokens: res.recycleTokens },
              boosters: res.boosters ?? prev.boosters,
              collection: res.collection ?? prev.collection,
              uniqueOwned: res.uniqueOwned ?? prev.uniqueOwned,
              totalCopies: res.totalCopies ?? prev.totalCopies,
            }
          : prev,
      );
      if (res.boosters) setCountdownSec(res.boosters.nextBoosterInSeconds);
      setTokenNotice(
        action === 'spendBooster'
          ? '🎺 +1 Booster ajouté sur ton lit !'
          : `✅ ${CARDS_BY_ID[targetCardId || '']?.name || 'Commune'} ajoutée !`,
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyAction(false);
    }
  };

  const missingCommons = useMemo(
    () =>
      catalog.cards.filter(
        (c) => c.rarity === 'common' && !c.exclusiveSource && (collection[c.id] || 0) === 0,
      ),
    [collection],
  );

  const filteredCards = useMemo(() => {
    return catalog.cards.filter((card) => {
      if (rarityFilter !== 'all' && card.rarity !== rarityFilter) return false;
      const qty = collection[card.id] || 0;
      if (ownershipFilter === 'owned' && qty === 0) return false;
      if (ownershipFilter === 'missing' && qty > 0) return false;
      return true;
    });
  }, [rarityFilter, ownershipFilter, collection]);

  const getSkill = (id: string | null): SkillDefinition | null =>
    id ? (catalog.skills[id] ?? null) : null;

  const uniqueOwned = state?.uniqueOwned ?? 0;
  const claimableQuests =
    state?.dailyQuests.filter((q) => !q.claimed && q.progress >= q.target).length ?? 0;

  return (
    <div className="app-shell">
      {errorMsg && (
        <div className="error-toast" role="alert">
          <div className="error-toast-text">
            <strong>Oups :</strong> {errorMsg}
          </div>
          <button
            type="button"
            className="close-icon-btn"
            aria-label="Fermer l'erreur"
            onClick={() => setErrorMsg(null)}
          />
        </div>
      )}

      {/* ================================================================
          1. LE BUREAU (Classeur + Deck 10 cartes)
         ================================================================ */}
      {tab === 'bureau' && (
        <main className="main-content">
          <div className="scene-topbar" style={{ padding: 0 }}>
            <div className="scene-topbar-title">📚 Le Bureau</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                className="floating-pill"
                onClick={() => {
                  setTokenNotice(null);
                  setShowTokenShop(true);
                }}
              >
                <img src="/ui/icon-token.webp" alt="" className="inline-token-icon" />
                <span>{state?.user.recycleTokens ?? 0}</span>
              </button>
              <span className="status-badge">
                {uniqueOwned}/{catalog.totalCards}
              </span>
            </div>
          </div>

          <div className="subtabs">
            <button
              type="button"
              className={`subtab-btn ${bureauSubTab === 'classeur' ? 'active' : ''}`}
              onClick={() => setBureauSubTab('classeur')}
            >
              📖 Classeur
            </button>
            <button
              type="button"
              className={`subtab-btn ${bureauSubTab === 'deck' ? 'active' : ''}`}
              onClick={() => setBureauSubTab('deck')}
            >
              🃏 Deck ({state?.deck.length ?? 0}/10)
            </button>
          </div>

          {bureauSubTab === 'classeur' ? (
            <>
              <div className="filter-group" style={{ marginTop: 0 }}>
                <div className="filter-row">
                  <button
                    type="button"
                    className={`chip ${ownershipFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setOwnershipFilter('all')}
                  >
                    Toutes
                  </button>
                  <button
                    type="button"
                    className={`chip ${ownershipFilter === 'owned' ? 'active' : ''}`}
                    onClick={() => setOwnershipFilter('owned')}
                  >
                    Possédées ({uniqueOwned})
                  </button>
                  <button
                    type="button"
                    className={`chip ${ownershipFilter === 'missing' ? 'active' : ''}`}
                    onClick={() => setOwnershipFilter('missing')}
                  >
                    Manquantes
                  </button>
                </div>
                <div className="filter-row">
                  {RARITY_FILTERS.map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      className={`chip ${rarityFilter === f.key ? 'active' : ''}`}
                      onClick={() => setRarityFilter(f.key)}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <section className="cards-grid">
                {filteredCards.map((card) => (
                  <CardTile
                    key={card.id}
                    card={card}
                    quantity={collection[card.id] || 0}
                    activeSkill={getSkill(card.activeSkillId)}
                    passiveSkill={getSkill(card.passiveSkillId)}
                    onSelect={setSelectedCard}
                    onSkillHoldStart={(c, active, passive) =>
                      setHeldSkill({ card: c, active, passive })
                    }
                    onSkillHoldEnd={() => setHeldSkill(null)}
                  />
                ))}
              </section>
            </>
          ) : (
            <DeckBuilderPanel
              allCards={catalog.cards}
              skillsById={catalog.skills}
              collection={collection}
              savedDeck={state?.deck ?? []}
              savedDefense={state?.defenseTeam ?? []}
              busy={busyAction}
              onSave={handleSaveDeck}
            />
          )}
        </main>
      )}

      {/* ================================================================
          2. TA CHAMBRE (Plein écran bord à bord + calques brillants)
         ================================================================ */}
      {tab === 'chambre' && (
        <div className="scene-fullscreen">
          <div className="scene-floating-topbar">
            <span className="floating-title-pill">🛏️ Ta Chambre</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                className="chambre-help-btn"
                aria-label="Revoir le tutoriel"
                title="Revoir le tutoriel"
                onClick={() => setOnboardingStep(0)}
              >
                <img src="/ui/btn-help.webp" alt="Aide" draggable={false} />
              </button>
              <span className="status-badge floating-pill">
                <span
                  className={`status-dot ${
                    status === 'telegram' ? 'ok' : status === 'error' ? 'err' : ''
                  }`}
                />
                {uniqueOwned}/{catalog.totalCards}
              </span>
            </div>
          </div>

          <div
            className="scene-stage-cover"
            style={{ aspectRatio: `${chambreLayout.width} / ${chambreLayout.height}` }}
          >
            <img
              src={chambreLayout.bgSrc}
              alt="Ta Chambre"
              className="scene-bg-img"
              draggable={false}
            />

            {/* 1. Porte -> Futurs Events */}
            {chambreLayout.objects['obj-porte'] && (
              <button
                type="button"
                className="scene-obj-btn"
                aria-label="Ouvrir les Événements"
                style={{
                  left: `${chambreLayout.objects['obj-porte'].leftPct}%`,
                  top: `${chambreLayout.objects['obj-porte'].topPct}%`,
                  width: `${chambreLayout.objects['obj-porte'].widthPct}%`,
                  height: `${chambreLayout.objects['obj-porte'].heightPct}%`,
                }}
                onClick={() => setShowEventsModal(true)}
              >
                <img
                  src={chambreLayout.objects['obj-porte'].src}
                  alt="Porte Events"
                  draggable={false}
                />
              </button>
            )}

            {/* 2. Tableau -> Quêtes du jour */}
            {chambreLayout.objects['obj-tableau'] && (
              <button
                type="button"
                className={`scene-obj-btn ${claimableQuests > 0 ? 'highlight' : ''}`}
                aria-label="Ouvrir le Tableau de Quêtes"
                style={{
                  left: `${chambreLayout.objects['obj-tableau'].leftPct}%`,
                  top: `${chambreLayout.objects['obj-tableau'].topPct}%`,
                  width: `${chambreLayout.objects['obj-tableau'].widthPct}%`,
                  height: `${chambreLayout.objects['obj-tableau'].heightPct}%`,
                }}
                onClick={() => setShowQuestsModal(true)}
              >
                <img
                  src={chambreLayout.objects['obj-tableau'].src}
                  alt="Tableau de Quêtes"
                  draggable={false}
                />
                {claimableQuests > 0 && <span className="hs-notif">{claimableQuests}</span>}
              </button>
            )}

            {/* 3. Bureau -> Onglet Bureau */}
            {chambreLayout.objects['obj-bureau'] && (
              <button
                type="button"
                className="scene-obj-btn"
                aria-label="Aller au Bureau"
                style={{
                  left: `${chambreLayout.objects['obj-bureau'].leftPct}%`,
                  top: `${chambreLayout.objects['obj-bureau'].topPct}%`,
                  width: `${chambreLayout.objects['obj-bureau'].widthPct}%`,
                  height: `${chambreLayout.objects['obj-bureau'].heightPct}%`,
                }}
                onClick={() => setTab('bureau')}
              >
                <img
                  src={chambreLayout.objects['obj-bureau'].src}
                  alt="Le Bureau"
                  draggable={false}
                />
              </button>
            )}

            {/* 4. Carton de Boosters sur le lit */}
            {chambreLayout.objects['obj-carton'] && (
              <button
                type="button"
                className={`scene-obj-btn ${
                  (state?.boosters.energy ?? 0) > 0 || (state && !state.user.welcomeClaimed)
                    ? 'highlight'
                    : ''
                }`}
                aria-label="Ouvrir la Réserve de Boosters"
                style={{
                  left: `${chambreLayout.objects['obj-carton'].leftPct}%`,
                  top: `${chambreLayout.objects['obj-carton'].topPct}%`,
                  width: `${chambreLayout.objects['obj-carton'].widthPct}%`,
                  height: `${chambreLayout.objects['obj-carton'].heightPct}%`,
                }}
                onClick={() => setShowBoostersModal(true)}
              >
                <img
                  src={chambreLayout.objects['obj-carton'].src}
                  alt="Carton de Boosters"
                  draggable={false}
                />
                {state && !state.user.welcomeClaimed && (
                  <span className="hs-notif welcome">🎁</span>
                )}
                <span className="obj-mini-timer">
                  {state?.boosters.energy ?? 0}/{state?.boosters.maxEnergy ?? 6}
                  {(state?.boosters.bonusBoosters ?? 0) > 0
                    ? ` +${state?.boosters.bonusBoosters}🎁`
                    : ` · ${formatShortTimer(countdownSec)}`}
                </span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ================================================================
          3. LE 3DKR (Plein écran bord à bord : Perso Social, Tapis PvP, Canettes Easter Egg)
         ================================================================ */}
      {tab === 'coloc' && (
        <div className="scene-fullscreen">
          <div className="scene-floating-topbar">
            <span className="floating-title-pill">🛋️ Le 3DKR</span>
            <span className="status-badge floating-pill">
              <span className="status-dot ok" /> Coloc ouverte
            </span>
          </div>

          <div
            className="scene-stage-cover"
            style={{ aspectRatio: `${colocLayout.width} / ${colocLayout.height}` }}
          >
            {/* 1. Fond du 3DKR */}
            <img
              src={colocLayout.bgSrc}
              alt="Le 3DKR"
              className="scene-bg-img"
              style={{ zIndex: 1 }}
              draggable={false}
            />

            {/* 2. Le Perso (sous l'accoudoir et la table) -> Menu Social */}
            {colocLayout.objects['obj-perso'] && (
              <button
                type="button"
                className="scene-obj-btn"
                aria-label="Ouvrir le Menu Social"
                style={{
                  zIndex: 2,
                  left: `${colocLayout.objects['obj-perso'].leftPct}%`,
                  top: `${colocLayout.objects['obj-perso'].topPct}%`,
                  width: `${colocLayout.objects['obj-perso'].widthPct}%`,
                  height: `${colocLayout.objects['obj-perso'].heightPct}%`,
                }}
                onClick={() => setShowSocialModal(true)}
              >
                <img
                  src={colocLayout.objects['obj-perso'].src}
                  alt="Pote Social"
                  draggable={false}
                />
              </button>
            )}

            {/* 3. L'accoudoir (par-dessus le perso, non bloquant) */}
            {colocLayout.objects['obj-acoudoir'] && (
              <img
                src={colocLayout.objects['obj-acoudoir'].src}
                alt=""
                className="scene-static-layer"
                style={{
                  zIndex: 3,
                  left: `${colocLayout.objects['obj-acoudoir'].leftPct}%`,
                  top: `${colocLayout.objects['obj-acoudoir'].topPct}%`,
                  width: `${colocLayout.objects['obj-acoudoir'].widthPct}%`,
                  height: `${colocLayout.objects['obj-acoudoir'].heightPct}%`,
                }}
                draggable={false}
              />
            )}

            {/* 4. La table (par-dessus le perso, sous les canettes et le tapis) */}
            {colocLayout.objects['obj-table'] && (
              <img
                src={colocLayout.objects['obj-table'].src}
                alt=""
                className="scene-static-layer"
                style={{
                  zIndex: 4,
                  left: `${colocLayout.objects['obj-table'].leftPct}%`,
                  top: `${colocLayout.objects['obj-table'].topPct}%`,
                  width: `${colocLayout.objects['obj-table'].widthPct}%`,
                  height: `${colocLayout.objects['obj-table'].heightPct}%`,
                }}
                draggable={false}
              />
            )}

            {/* 5. Le Tapis de jeu (par-dessus la table) -> Menu PvP */}
            {colocLayout.objects['obj-tapis'] && (
              <button
                type="button"
                className="scene-obj-btn highlight"
                aria-label="Ouvrir le Menu PvP"
                style={{
                  zIndex: 5,
                  left: `${colocLayout.objects['obj-tapis'].leftPct}%`,
                  top: `${colocLayout.objects['obj-tapis'].topPct}%`,
                  width: `${colocLayout.objects['obj-tapis'].widthPct}%`,
                  height: `${colocLayout.objects['obj-tapis'].heightPct}%`,
                }}
                onClick={() => setShowPvpModal(true)}
              >
                <img
                  src={colocLayout.objects['obj-tapis'].src}
                  alt="Tapis PvP"
                  draggable={false}
                />
              </button>
            )}

            {/* 6. Les Canettes (par-dessus la table) -> Easter Egg ! */}
            {colocLayout.objects['obj-cannettes'] && (
              <button
                type="button"
                key={`cans-${cansClicks}`}
                className={`scene-secret-btn ${cansClicks > 0 ? 'clink' : ''}`}
                aria-label="Canettes du 3DKR"
                style={{
                  zIndex: 6,
                  left: `${colocLayout.objects['obj-cannettes'].leftPct}%`,
                  top: `${colocLayout.objects['obj-cannettes'].topPct}%`,
                  width: `${colocLayout.objects['obj-cannettes'].widthPct}%`,
                  height: `${colocLayout.objects['obj-cannettes'].heightPct}%`,
                }}
                onClick={() => {
                  const next = cansClicks + 1;
                  setCansClicks(next);
                  const line = CANS_EASTER_EGG_LINES[(next - 1) % CANS_EASTER_EGG_LINES.length];
                  setCansToast(next >= 10 ? `${line} (×${next} 🍻)` : line);
                  window.setTimeout(() => {
                    setCansToast((cur) => (cur?.startsWith(line) ? null : cur));
                  }, 2600);
                }}
              >
                <img
                  src={colocLayout.objects['obj-cannettes'].src}
                  alt="Canettes"
                  draggable={false}
                />
              </button>
            )}
          </div>

          {cansToast && <div className="easter-egg-toast">{cansToast}</div>}
        </div>
      )}

      {/* ================================================================
          4. LE MONDE (Hub -> Histoire / Tour / Events)
         ================================================================ */}
      {tab === 'monde' && state && (
        <>
          {mondeView === 'hub' && (
            <div className="scene-screen monde-hub-screen">
              <div className="scene-topbar">
                <div className="scene-topbar-title">🗺️ Le Monde</div>
                <span className="status-badge">Niv. PvE {state.user.pveLevel}</span>
              </div>

              <div className="monde-art-stack">
                <button
                  type="button"
                  className="monde-art-item"
                  onClick={() => setMondeView('histoire')}
                >
                  <img
                    src="/ui/monde-carte.webp"
                    alt="Histoire"
                    className="monde-art-img carte"
                    draggable={false}
                  />
                  <span className="monde-art-label">
                    Histoire · {state.clearedStages.length}/9
                  </span>
                </button>

                <button
                  type="button"
                  className="monde-art-item"
                  onClick={() => setMondeView('tour')}
                >
                  <img
                    src="/ui/monde-tour.webp"
                    alt="Tour Mensuelle"
                    className="monde-art-img tour"
                    draggable={false}
                  />
                  <span className="monde-art-label">Tour · 30 étages</span>
                </button>

                <button
                  type="button"
                  className="monde-art-item muted"
                  onClick={() => setShowEventsModal(true)}
                >
                  <img
                    src="/ui/monde-events.webp"
                    alt="Events"
                    className="monde-art-img events"
                    draggable={false}
                  />
                  <span className="monde-art-label">Events</span>
                </button>
              </div>
            </div>
          )}

          {mondeView === 'histoire' && (
            <StoryPanel
              story={story}
              cardsById={CARDS_BY_ID}
              skillsById={catalog.skills}
              deck={state.deck}
              clearedStages={state.clearedStages}
              storyFaction={state.user.storyFaction || null}
              storyInstrument={state.user.storyInstrument || null}
              isDevAdmin={Boolean(state.user.isDevAdmin)}
              pveLevel={state.user.pveLevel}
              pveXp={state.user.pveXp}
              dailyRuns={state.user.dailyStoryRuns}
              dailyLimit={state.user.dailyStoryLimit}
              busy={busyAction}
              onBack={() => setMondeView('hub')}
              onGoDeckBuilder={() => {
                setTab('bureau');
                setBureauSubTab('deck');
              }}
              onChooseFaction={handleChooseStoryFaction}
              onOpenInstrumentQuiz={() => setShowInstrumentQuiz(true)}
              onLaunchBattle={handleLaunchStoryBattle}
            />
          )}

          {mondeView === 'tour' && (
            <TowerPanel
              myTelegramId={state.user.telegramId}
              deck={state.deck}
              cardsById={CARDS_BY_ID}
              skillsById={catalog.skills}
              onBack={() => setMondeView('hub')}
              onGoDeckBuilder={() => {
                setTab('bureau');
                setBureauSubTab('deck');
              }}
              onTowerBattleDone={({ title, battle, rewards, boosters }) => {
                setActiveBattle({ stageTitle: title, mode: 'tower', battle, rewards });
                setState((prev) => {
                  if (!prev) return prev;
                  const nextCol = { ...prev.collection };
                  if (rewards.exclusiveCardId) {
                    nextCol[rewards.exclusiveCardId] =
                      (nextCol[rewards.exclusiveCardId] || 0) + 1;
                  }
                  return {
                    ...prev,
                    user: {
                      ...prev.user,
                      pveLevel: rewards.newPveLevel,
                      pveXp: rewards.newPveXp,
                    },
                    boosters,
                    collection: nextCol,
                    uniqueOwned: Object.keys(nextCol).length,
                    totalCopies: Object.values(nextCol).reduce((a, b) => a + b, 0),
                  };
                });
                setCountdownSec(boosters.nextBoosterInSeconds);
              }}
            />
          )}
        </>
      )}

      {/* ================================================================
          MODALES SUPERPOSÉES (concept1.pdf)
         ================================================================ */}

      {/* Modale Boosters (clic sur le Carton dans Ta Chambre : aperçu booster + choix Jauge vs Quêtes) */}
      {showBoostersModal && state && (
        <div className="modal-backdrop" onClick={() => setShowBoostersModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header" style={{ marginBottom: 0 }}>
              <h3 className="panel-title">📦 Carton de Boosters</h3>
              <button
                type="button"
                className="close-icon-btn"
                aria-label="Fermer"
                onClick={() => setShowBoostersModal(false)}
              />
            </div>

            {!state.user.welcomeClaimed && (
              <button
                type="button"
                className="btn btn-primary"
                disabled={busyAction}
                onClick={() => void handleClaimWelcome()}
              >
                🎁 Ouvrir le Pack de Bienvenue (10 cartes)
              </button>
            )}

            <div className="booster-choice-grid">
              {/* Option 1 : Boosters Jauge 6/6 */}
              <button
                type="button"
                className={`booster-choice-card ${state.boosters.energy > 0 ? 'ready' : ''}`}
                disabled={busyAction || state.boosters.energy < 1}
                onClick={() => void handleOpenBooster('gauge')}
              >
                <span className="booster-card-pill">⏱ Jauge 2h</span>
                <img
                  src="/ui/booster-full.webp"
                  alt="Booster BAJ 01"
                  className="booster-choice-img"
                  draggable={false}
                />
                <div className="booster-choice-title">
                  {state.boosters.energy} / {state.boosters.maxEnergy}
                </div>
                <div className="booster-choice-sub">{formatShortTimer(countdownSec)}</div>
              </button>

              {/* Option 2 : Boosters Quêtes / Bonus */}
              <button
                type="button"
                className={`booster-choice-card ${(state.boosters.bonusBoosters || 0) > 0 ? 'ready bonus' : ''}`}
                disabled={busyAction || (state.boosters.bonusBoosters || 0) < 1}
                onClick={() => void handleOpenBooster('bonus')}
              >
                <span className="booster-card-pill bonus">🎁 Quêtes</span>
                <img
                  src="/ui/booster-full.webp"
                  alt="Booster Quêtes"
                  className="booster-choice-img"
                  draggable={false}
                />
                <div className="booster-choice-title">
                  {state.boosters.bonusBoosters || 0} dispo
                </div>
                <div className="booster-choice-sub">Quêtes · Histoire · Tour</div>
              </button>
            </div>

            <div className="gauge-slots" style={{ margin: '2px 0 0' }}>
              {Array.from({ length: state.boosters.maxEnergy }, (_, i) => (
                <div
                  key={i}
                  className={`gauge-slot ${i < state.boosters.energy ? 'filled' : ''}`}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modale Quêtes (clic sur le Tableau blanc dans Ta Chambre) */}
      {showQuestsModal && state && (
        <div className="modal-backdrop" onClick={() => setShowQuestsModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header" style={{ marginBottom: 0 }}>
              <h3 className="panel-title">📋 Tableau de Quêtes</h3>
              <button
                type="button"
                className="close-icon-btn"
                aria-label="Fermer"
                onClick={() => setShowQuestsModal(false)}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {state.dailyQuests.map((q) => {
                const done = q.progress >= q.target;
                return (
                  <div key={q.questType} className="quest-row">
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>{q.label}</div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                        {q.progress}/{q.target} · +{q.rewardBoosters} booster
                      </div>
                    </div>
                    {q.claimed ? (
                      <span className="panel-meta">✅</span>
                    ) : done ? (
                      <button
                        type="button"
                        className="quest-claim-btn"
                        disabled={busyAction}
                        onClick={() => void handleClaimQuest(q)}
                      >
                        Réclamer
                      </button>
                    ) : (
                      <span className="panel-meta">
                        {q.progress}/{q.target}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modale Social (clic sur le Canapé du 3DKR) */}
      {showSocialModal && state && (
        <div className="modal-backdrop" onClick={() => setShowSocialModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header" style={{ marginBottom: 0 }}>
              <h3 className="panel-title">🤝 Le 3DKR · Social</h3>
              <button
                type="button"
                className="close-icon-btn"
                aria-label="Fermer"
                onClick={() => setShowSocialModal(false)}
              />
            </div>
            <ColocPanel
              myTelegramId={state.user.telegramId}
              allCards={catalog.cards}
              collection={collection}
              onCollectionUpdated={(payload) => {
                setState((prev) =>
                  prev
                    ? {
                        ...prev,
                        collection: payload.collection,
                        uniqueOwned: payload.uniqueOwned,
                        totalCopies: payload.totalCopies,
                        boosters: payload.boosters ?? prev.boosters,
                      }
                    : prev,
                );
              }}
            />
          </div>
        </div>
      )}

      {/* Modale PvP (clic sur la Table basse du 3DKR) */}
      {showPvpModal && state && (
        <div className="modal-backdrop" onClick={() => setShowPvpModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header" style={{ marginBottom: 0 }}>
              <h3 className="panel-title">⚔️ Le 3DKR · Table PvP</h3>
              <button
                type="button"
                className="close-icon-btn"
                aria-label="Fermer"
                onClick={() => setShowPvpModal(false)}
              />
            </div>
            <PvpPanel
              deck={state.deck}
              cardsById={CARDS_BY_ID}
              skillsById={catalog.skills}
              initialRoomCode={pendingPvpRoom}
              onClearInitialRoom={() => setPendingPvpRoom(null)}
              onGoDeckBuilder={() => {
                setShowPvpModal(false);
                setTab('bureau');
                setBureauSubTab('deck');
              }}
              onShowBattle={(title, battle, winnerLabel, subtitle) => {
                setShowPvpModal(false);
                setActiveBattle({
                  stageTitle: title,
                  mode: 'pvp',
                  battle,
                  pvpSummary: { winnerLabel, subtitle },
                });
              }}
            />
          </div>
        </div>
      )}

      {/* Modale Futurs Events */}
      {showEventsModal && (
        <div className="modal-backdrop" onClick={() => setShowEventsModal(false)}>
          <div className="modal-box" style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: '2rem' }}>🎉</div>
            <h3 className="panel-title">Futurs Événements</h3>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
              Boss communautaires, tournois de la fanfare et soirées spéciales arrivent bientôt ici !
            </p>
            <button
              type="button"
              className="btn btn-dark"
              onClick={() => setShowEventsModal(false)}
            >
              Compris
            </button>
          </div>
        </div>
      )}

      {/* Info-bulle appui long Option A */}
      {heldSkill && (
        <div className="skill-tooltip" role="tooltip">
          <div className="skill-tooltip-title">
            {heldSkill.card.name} —{' '}
            {heldSkill.active
              ? `${heldSkill.active.icon} ${heldSkill.active.name} (Én. ${heldSkill.card.energyCost})`
              : '💪 Carte Pures Stats'}
          </div>
          <div className="skill-tooltip-desc">
            {heldSkill.active
              ? heldSkill.active.shortDesc
              : 'Pas de compétence active : stats brutes maximisées.'}
            {heldSkill.passive && (
              <div style={{ marginTop: 6, color: 'var(--joe-yellow)' }}>
                <strong>Passif ({heldSkill.passive.name}) :</strong> {heldSkill.passive.shortDesc}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Ouverture de Booster style Pokémon TCG Pocket */}
      {openingPack && (
        <BoosterOpeningModal
          title={openingPack.title}
          drawn={openingPack.cards}
          cardsById={CARDS_BY_ID}
          onClose={() => setOpeningPack(null)}
        />
      )}

      {/* Tutoriel d'arrivée (Babaj & Le Chigre) — hors scene-fullscreen pour z-index propre */}
      {onboardingStep !== null && !openingPack && state && (
        <OnboardingOverlay
          stepIndex={onboardingStep}
          welcomeClaimed={state.user.welcomeClaimed}
          busy={busyAction}
          onPrev={() => setOnboardingStep((cur) => (cur !== null && cur > 0 ? cur - 1 : 0))}
          onNext={() => {
            if (onboardingStep + 1 >= ONBOARDING_STEPS.length) {
              finishOnboarding(true);
            } else {
              setOnboardingStep(onboardingStep + 1);
            }
          }}
          onSkip={() => finishOnboarding(true)}
          onClaimWelcome={() => void handleClaimWelcome(true)}
        />
      )}

      {/* Replay Combat 5v5 (Pions Hexagones) */}
      {activeBattle && (
        <BattleReplayModal
          stageTitle={activeBattle.stageTitle}
          mode={activeBattle.mode}
          battle={activeBattle.battle}
          rewards={activeBattle.rewards}
          pvpSummary={activeBattle.pvpSummary}
          cardsById={CARDS_BY_ID}
          skillsById={catalog.skills}
          onClose={() => {
            const outro = activeBattle.outroStage || null;
            const shouldOpenQuiz = Boolean(activeBattle.openInstrumentQuiz);
            setActiveBattle(null);
            if (outro) {
              setStoryOutroStage(outro);
            } else if (shouldOpenQuiz) {
              setShowInstrumentQuiz(true);
            }
          }}
        />
      )}

      {/* Mini-quiz unique d'instrument après victoire sur le Stage 3-2 */}
      {showInstrumentQuiz && !state?.user.storyInstrument && (
        <InstrumentQuizModal
          cardsById={CARDS_BY_ID}
          busy={busyAction}
          onConfirmInstrument={handleChooseStoryInstrument}
          onCancel={() => setShowInstrumentQuiz(false)}
        />
      )}

      {/* Cinématique de fin après une 1re victoire en Mode Histoire */}
      {storyOutroStage && storyOutroStage.outro && storyOutroStage.outro.length > 0 && (
        <StoryCinematicModal
          title={`${storyOutroStage.number} · ${storyOutroStage.title}`}
          subtitle="Victoire !"
          lines={resolveStageLines(storyOutroStage.outro, state?.user.storyFaction)}
          cardsById={CARDS_BY_ID}
          finishLabel="Continuer"
          onComplete={() => setStoryOutroStage(null)}
        />
      )}

      {/* Modale détail Full d'une carte (+ Recyclage ciblé) */}
      {selectedCard && (
        <div className="modal-backdrop" onClick={() => setSelectedCard(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-card-preview">
              <img src={getCardImageUrl(selectedCard.fullPath)} alt={selectedCard.name} />
              <div className="stats-overlay">
                <span className="stat-badge hp">PV {selectedCard.hp}</span>
                <span className="stat-badge atk">ATQ {selectedCard.atk}</span>
                <span className="stat-badge spd">VIT {selectedCard.spd}</span>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '1rem' }}>{selectedCard.name}</strong>
                <span className="panel-meta">
                  {collection[selectedCard.id]
                    ? `Possédée ×${collection[selectedCard.id]}`
                    : 'Non possédée'}
                </span>
              </div>
              {getSkill(selectedCard.activeSkillId) && (
                <p style={{ margin: '6px 0 0', fontSize: '0.84rem', lineHeight: 1.4 }}>
                  {getSkill(selectedCard.activeSkillId)?.icon}{' '}
                  <strong>{getSkill(selectedCard.activeSkillId)?.name} :</strong>{' '}
                  {getSkill(selectedCard.activeSkillId)?.shortDesc}
                </p>
              )}
              {getSkill(selectedCard.passiveSkillId) && (
                <p style={{ margin: '4px 0 0', fontSize: '0.84rem', lineHeight: 1.4 }}>
                  <strong>Passif :</strong> {getSkill(selectedCard.passiveSkillId)?.shortDesc}
                </p>
              )}
              {tokenNotice && (
                <p style={{ margin: '6px 0 0', fontSize: '0.8rem', fontWeight: 700, color: 'var(--joe-green)' }}>
                  {tokenNotice}
                </p>
              )}
            </div>

            {(collection[selectedCard.id] || 0) >= 2 && (
              <button
                type="button"
                className="btn btn-primary"
                disabled={busyAction}
                onClick={() => void handleBurnDuplicate(selectedCard)}
              >
                ♻️ Recycler 1 doublon (+{RARITY_TOKEN_VALUE[selectedCard.rarity]} 🪙)
              </button>
            )}

            <button
              type="button"
              className="btn btn-dark"
              onClick={() => {
                setSelectedCard(null);
                setTokenNotice(null);
              }}
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {/* Modale Boutique Jetons */}
      {showTokenShop && state && (
        <div className="modal-backdrop" onClick={() => setShowTokenShop(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header" style={{ marginBottom: 0 }}>
              <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <img src="/ui/icon-token.webp" alt="" className="inline-token-icon" />
                Jetons ({state.user.recycleTokens})
              </h3>
              <button
                type="button"
                className="close-icon-btn"
                aria-label="Fermer"
                onClick={() => setShowTokenShop(false)}
              />
            </div>
            {tokenNotice && (
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--joe-green)' }}>
                {tokenNotice}
              </div>
            )}
            <button
              type="button"
              className="btn btn-primary"
              disabled={busyAction || state.user.recycleTokens < 15}
              onClick={() => void handleSpendTokens('spendBooster')}
            >
              {state.user.recycleTokens >= 15
                ? '🎺 15 🪙 → +1 Booster aléatoire'
                : `15 🪙 requis pour 1 Booster (${state.user.recycleTokens}/15)`}
            </button>

            <div>
              <div className="panel-meta" style={{ marginBottom: 6 }}>
                ● Finir une Commune manquante (10 🪙) :
              </div>
              {missingCommons.length === 0 ? (
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--joe-green)', fontWeight: 700 }}>
                  Toutes les Communes possédées !
                </p>
              ) : (
                <div className="cards-grid">
                  {missingCommons.map((c) => (
                    <div key={c.id} className="recycle-card-item">
                      <img src={getCardImageUrl(c.thumbPath)} alt={c.name} />
                      <div className="recycle-card-name">{c.name}</div>
                      <button
                        type="button"
                        className="quest-claim-btn"
                        style={{ width: '100%' }}
                        disabled={busyAction || state.user.recycleTokens < 10}
                        onClick={() => void handleSpendTokens('spendCommon', c.id)}
                      >
                        10 🪙
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Navigation basse (ordre exact de concept1.pdf + tes 4 icônes dessinées à la main) */}
      <nav className="bottom-nav" aria-label="Navigation principale">
        <button
          type="button"
          className={`nav-item ${tab === 'bureau' ? 'active' : ''}`}
          onClick={() => setTab('bureau')}
        >
          <img src="/ui/nav-bureau.webp" alt="Bureau" className="nav-icon-img" draggable={false} />
          <span>Bureau</span>
        </button>
        <button
          type="button"
          className={`nav-item ${tab === 'chambre' ? 'active' : ''}`}
          onClick={() => setTab('chambre')}
        >
          <img
            src="/ui/nav-chambre.webp"
            alt="Chambre"
            className="nav-icon-img"
            draggable={false}
          />
          <span>Chambre</span>
        </button>
        <button
          type="button"
          className={`nav-item ${tab === 'coloc' ? 'active' : ''}`}
          onClick={() => setTab('coloc')}
        >
          <img src="/ui/nav-3dkr.webp" alt="Le 3DKR" className="nav-icon-img" draggable={false} />
          <span>Le 3DKR</span>
        </button>
        <button
          type="button"
          className={`nav-item ${tab === 'monde' ? 'active' : ''}`}
          onClick={() => {
            setTab('monde');
            setMondeView('hub');
          }}
        >
          <img src="/ui/nav-monde.webp" alt="Monde" className="nav-icon-img" draggable={false} />
          <span>Monde</span>
        </button>
      </nav>
    </div>
  );
};

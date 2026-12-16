import React, { useCallback, useEffect, useMemo, useState } from 'react';
import catalogRaw from '../../shared/data/cards.json';
import storyRaw from '../../shared/data/story.json';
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
  StoryStageDef,
} from '../../shared/types';
import {
  callServerless,
  getCardImageUrl,
  getTelegramWebApp,
  isInsideTelegram,
} from './api/serverless';
import { BattleReplayModal } from './components/BattleReplayModal';
import { BoosterOpeningModal } from './components/BoosterOpeningModal';
import { CardTile } from './components/CardTile';
import { ColocPanel } from './components/ColocPanel';
import { DeckBuilderPanel } from './components/DeckBuilderPanel';
import { PvpPanel } from './components/PvpPanel';
import { StoryPanel } from './components/StoryPanel';
import { TowerPanel } from './components/TowerPanel';

type LocationTab = 'chambre' | 'bureau' | 'coloc' | 'monde';
type BureauSubTab = 'classeur' | 'deck';
type MondeSubTab = 'histoire' | 'tour' | 'pvp';
type OwnershipFilter = 'all' | 'owned' | 'missing';

const catalog = catalogRaw as unknown as CardsCatalog;
const story = storyRaw as unknown as StoryCatalog;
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
  { key: 'common', label: '● Commune' },
  { key: 'uncommon', label: '◆ Peu com.' },
  { key: 'rare', label: '★ Rare' },
  { key: 'ultra_rare', label: '★★ Ultra' },
  { key: 'secret', label: '👑 Secrète' },
];

function formatCountdown(totalSec: number | null): string {
  if (totalSec === null || totalSec <= 0) return 'Jauge pleine !';
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${h}h ${pad(m)}m ${pad(s)}s`;
}

export const App: React.FC = () => {
  const [tab, setTab] = useState<LocationTab>('chambre');
  const [bureauSubTab, setBureauSubTab] = useState<BureauSubTab>('classeur');
  const [mondeSubTab, setMondeSubTab] = useState<MondeSubTab>('histoire');
  const [pendingPvpRoom, setPendingPvpRoom] = useState<string | null>(null);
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
    battle: BattleLog;
    rewards?: PlayStoryResponse['rewards'];
    pvpSummary?: { winnerLabel: string; subtitle: string };
  } | null>(null);

  const [selectedCard, setSelectedCard] = useState<CardData | null>(null);
  const [showTokenShop, setShowTokenShop] = useState(false);
  const [tokenNotice, setTokenNotice] = useState<string | null>(null);
  const [heldSkill, setHeldSkill] = useState<{
    card: CardData;
    active: SkillDefinition | null;
    passive: SkillDefinition | null;
  } | null>(null);

  const loadState = useCallback(async () => {
    setErrorMsg(null);
    if (!isInsideTelegram()) {
      const localState: PlayerStateResponse = {
        user: {
          telegramId: 0,
          username: 'dev_preview',
          displayName: 'Fanfaron (Aperçu local)',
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
      };
      setState(localState);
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
          setTab('monde');
          setMondeSubTab('pvp');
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
      };
    });
    setCountdownSec(res.boosters.nextBoosterInSeconds);
  };

  const handleClaimWelcome = async () => {
    if (!state || busyAction) return;
    setBusyAction(true);
    setErrorMsg(null);
    try {
      if (status === 'local') {
        const sample = catalog.cards.slice(0, 10).map((c) => ({
          cardId: c.id,
          rarity: c.rarity,
          isNew: true,
          newQuantity: 1,
        }));
        applyDrawToLocalState(
          { cards: sample, boosters: state.boosters, uniqueOwned: 10, totalCopies: 10 },
          true,
        );
        setOpeningPack({ title: '🎁 Pack de Bienvenue de Babaj', cards: sample });
      } else {
        const res = await callServerless<OpenBoosterResponse>('claimWelcomePack');
        applyDrawToLocalState(res, true);
        setOpeningPack({ title: '🎁 Pack de Bienvenue de Babaj', cards: res.cards });
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyAction(false);
    }
  };

  const handleOpenBooster = async () => {
    if (!state || busyAction || state.boosters.energy < 1) return;
    setBusyAction(true);
    setErrorMsg(null);
    try {
      if (status === 'local') {
        const nextCollection = { ...state.collection };
        const drawn: DrawnCardResult[] = Array.from({ length: 5 }, () => {
          const c = catalog.cards[Math.floor(Math.random() * catalog.cards.length)];
          const prevQty = nextCollection[c.id] || 0;
          const newQuantity = prevQty + 1;
          nextCollection[c.id] = newQuantity;
          return { cardId: c.id, rarity: c.rarity, isNew: prevQty === 0, newQuantity };
        });
        applyDrawToLocalState(
          {
            cards: drawn,
            boosters: {
              ...state.boosters,
              energy: state.boosters.energy - 1,
              nextBoosterInSeconds: 7200,
            },
            uniqueOwned: Object.keys(nextCollection).length,
            totalCopies: Object.values(nextCollection).reduce((a, b) => a + b, 0),
          },
          false,
        );
        setOpeningPack({ title: '🎺 Booster La Band’à Joe', cards: drawn });
      } else {
        const res = await callServerless<OpenBoosterResponse>('openBooster');
        applyDrawToLocalState(res, false);
        setOpeningPack({ title: '🎺 Booster La Band’à Joe', cards: res.cards });
        // Rafraîchit les quêtes quotidiennes (open_booster)
        void loadState();
      }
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
      if (status === 'telegram') {
        const res = await callServerless<{
          boosters: PlayerStateResponse['boosters'];
          dailyQuests: DailyQuestItem[];
        }>('claimQuest', { questType: quest.questType });
        setState((prev) =>
          prev
            ? { ...prev, boosters: res.boosters, dailyQuests: res.dailyQuests }
            : prev,
        );
        setCountdownSec(res.boosters.nextBoosterInSeconds);
      }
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
      if (status === 'local') {
        setState((prev) => (prev ? { ...prev, deck: cardIds, defenseTeam } : prev));
      } else {
        const res = await callServerless<{ deck: string[]; defenseTeam: FormationSlot[] }>(
          'saveDeck',
          { cardIds, defenseTeam },
        );
        setState((prev) =>
          prev ? { ...prev, deck: res.deck, defenseTeam: res.defenseTeam } : prev,
        );
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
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
        battle: res.battle,
        rewards: res.rewards,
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
      setTokenNotice(`♻️ +${res.gainedTokens} jeton(s) gagné(s) ! (Total : ${res.recycleTokens} 🪙)`);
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
          ? '🎺 +1 Booster ajouté dans ta Chambre !'
          : `✅ ${CARDS_BY_ID[targetCardId || '']?.name || 'Commune'} ajoutée à ton classeur !`,
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setBusyAction(false);
    }
  };

  const collection = state?.collection ?? {};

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
  const totalCopies = state?.totalCopies ?? 0;
  const duplicatesCount = Math.max(0, totalCopies - uniqueOwned);
  const completionPct = Math.round((uniqueOwned / Math.max(1, catalog.totalCards)) * 100);

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="brand-wrap">
          <div className="brand-emblem">🎺</div>
          <div>
            <h1 className="brand-title">Joedissey</h1>
            <div className="brand-sub">La Band'à Joe · Set 1</div>
          </div>
        </div>
        <span className="status-badge">
          <span
            className={`status-dot ${
              status === 'telegram' ? 'ok' : status === 'error' ? 'err' : ''
            }`}
          />
          {state ? `${uniqueOwned}/${catalog.totalCards}` : '…'}
        </span>
      </header>

      <main className="main-content">
        {errorMsg && (
          <div className="panel" style={{ borderColor: 'var(--joe-red)', background: '#fff5f5' }}>
            <strong style={{ color: 'var(--joe-red)' }}>Oups :</strong> {errorMsg}
          </div>
        )}

        {/* 1. LA CHAMBRE ÉTUDIANTE */}
        {tab === 'chambre' && (
          <>
            <section className="scene-banner chambre">
              <div className="scene-kicker">🛏️ Lieu 1 · Accueil</div>
              <h2 className="scene-title">
                {state ? `Chambre de ${state.user.displayName}` : 'Ta Chambre étudiante'}
              </h2>
              <p className="scene-desc">
                Ouvre tes boosters, valide tes quêtes du jour et prépare ta prochaine répèt’.
              </p>
            </section>

            {state && !state.user.welcomeClaimed && (
              <section className="panel welcome-panel">
                <div className="panel-header">
                  <h3 className="panel-title">🎁 Pack de Bienvenue de Babaj</h3>
                  <span className="panel-meta">10 cartes uniques</span>
                </div>
                <p style={{ margin: '0 0 12px', fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                  Bienvenue dans la fanfare ! Récupère tes 10 premières cartes offertes pour
                  démarrer ton classeur et ton premier deck.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={busyAction}
                  onClick={() => void handleClaimWelcome()}
                >
                  {busyAction ? 'Ouverture…' : '🎁 Ouvrir le Pack de Bienvenue'}
                </button>
              </section>
            )}

            <section className="panel">
              <div className="panel-header">
                <h3 className="panel-title">Boosters Fanfare</h3>
                <span className="panel-meta">
                  {state ? `${state.boosters.energy} / ${state.boosters.maxEnergy}` : '…'}
                </span>
              </div>

              <div className="gauge-slots" aria-label="Jauge de boosters">
                {Array.from({ length: state?.boosters.maxEnergy ?? 6 }, (_, i) => (
                  <div
                    key={i}
                    className={`gauge-slot ${state && i < state.boosters.energy ? 'filled' : ''}`}
                  />
                ))}
              </div>

              <div className="booster-pack-visual">
                <div className="booster-foil-icon">
                  🎺
                  <span>5 CARTES</span>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: '0.92rem', marginBottom: 3 }}>
                    Booster Set 1 (BAJ-2026)
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', lineHeight: 1.35 }}>
                    5 cartes dont <strong>1 ◆ Peu commune ou mieux</strong> garantie.
                    <br />
                    Prochain booster : <strong>{formatCountdown(countdownSec)}</strong>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                disabled={!state || busyAction || state.boosters.energy < 1}
                onClick={() => void handleOpenBooster()}
              >
                {busyAction
                  ? 'Tirage en cours…'
                  : state && state.boosters.energy > 0
                    ? `✨ Ouvrir un booster (${state.boosters.energy} dispo)`
                    : `⏳ Recharge dans ${formatCountdown(countdownSec)}`}
              </button>
            </section>

            {/* Quêtes quotidiennes plafonnées */}
            {state && state.dailyQuests.length > 0 && (
              <section className="panel">
                <div className="panel-header">
                  <h3 className="panel-title">📋 Quêtes du jour</h3>
                  <span className="panel-meta">Max +3 boosters/jour</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {state.dailyQuests.map((q) => {
                    const done = q.progress >= q.target;
                    return (
                      <div key={q.questType} className="quest-row">
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>{q.label}</div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                            {q.progress} / {q.target} · Récompense : +{q.rewardBoosters} booster
                          </div>
                        </div>
                        {q.claimed ? (
                          <span className="panel-meta">✅ Fait</span>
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
              </section>
            )}

            <section className="panel">
              <div className="panel-header">
                <h3 className="panel-title">Progression du Classeur</h3>
                <span className="panel-meta">{completionPct} %</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${completionPct}%` }} />
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginTop: 8,
                  fontSize: '0.8rem',
                  color: 'var(--ink-muted)',
                }}
              >
                <span>
                  <strong>{uniqueOwned}</strong> / {catalog.totalCards} uniques
                </span>
                <span>
                  <strong>{duplicatesCount}</strong> doublon{duplicatesCount > 1 ? 's' : ''}
                </span>
              </div>
            </section>
          </>
        )}

        {/* 2. LE BUREAU D'ÉTUDIANT (CLASSEUR + DECKBUILDER 10 CARTES) */}
        {tab === 'bureau' && (
          <>
            <section className="scene-banner bureau">
              <div className="scene-kicker">📚 Lieu 2 · Collection & Decks</div>
              <h2 className="scene-title">Le Bureau d’étudiant</h2>
              <p className="scene-desc" style={{ marginBottom: 12 }}>
                Consulte ton classeur ({uniqueOwned}/{catalog.totalCards}) ou prépare ton deck de 10
                cartes uniques.
              </p>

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
                  🃏 Mon Deck ({state?.deck.length ?? 0}/10)
                </button>
              </div>

              {bureauSubTab === 'classeur' && (
                <>
                  <div
                    className="quest-row"
                    style={{ marginTop: 10, background: 'var(--bg-card)' }}
                  >
                    <div style={{ fontSize: '0.82rem' }}>
                      <strong>🪙 {state?.user.recycleTokens ?? 0} jetons</strong>
                      <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
                        Touche une carte en doublon (×2) pour la recycler sans erreur
                      </div>
                    </div>
                    <button
                      type="button"
                      className="quest-claim-btn"
                      onClick={() => {
                        setTokenNotice(null);
                        setShowTokenShop(true);
                      }}
                    >
                      Dépenser
                    </button>
                  </div>

                  <div className="filter-group">
                  <div className="filter-row">
                    <button
                      type="button"
                      className={`chip ${ownershipFilter === 'all' ? 'active' : ''}`}
                      onClick={() => setOwnershipFilter('all')}
                    >
                      Toutes ({catalog.totalCards})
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
                      Manquantes ({catalog.totalCards - uniqueOwned})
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
                </>
              )}
            </section>

            {bureauSubTab === 'classeur' ? (
              filteredCards.length === 0 ? (
                <section className="panel" style={{ textAlign: 'center', padding: 28 }}>
                  <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
                    Aucune carte ne correspond à ces filtres pour l’instant.
                  </p>
                </section>
              ) : (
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
              )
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
          </>
        )}

        {/* 3. LE SALON DE COLOC (ÉCHANGES, RECYCLAGE OPTION C, CLASSEMENT) */}
        {tab === 'coloc' && state && (
          <>
            <section className="scene-banner coloc">
              <div className="scene-kicker">🛋️ Lieu 3 · Social & Échanges</div>
              <h2 className="scene-title">Le Salon de Coloc</h2>
              <p className="scene-desc">
                Échanges 1v1 entre amis (3/jour), recyclage de doublons et classement PvP.
              </p>
            </section>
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
                if (payload.boosters) {
                  setCountdownSec(payload.boosters.nextBoosterInSeconds);
                }
              }}
            />
          </>
        )}

        {/* 4. LE MONDE (HISTOIRE & PVP DRAFT / ASYNCHRONE) */}
        {tab === 'monde' && state && (
          <>
            <section className="scene-banner monde">
              <div className="scene-kicker">🗺️ Lieu 4 · Campus & Combats</div>
              <h2 className="scene-title">Le Monde — CentraleSupélec</h2>
              <p className="scene-desc" style={{ marginBottom: 12 }}>
                Mode Histoire scénarisé ou combats PvP 5v5 contre tes potes de la fanfare !
              </p>
              <div className="subtabs three">
                <button
                  type="button"
                  className={`subtab-btn ${mondeSubTab === 'histoire' ? 'active' : ''}`}
                  onClick={() => setMondeSubTab('histoire')}
                >
                  📖 Histoire
                </button>
                <button
                  type="button"
                  className={`subtab-btn ${mondeSubTab === 'tour' ? 'active' : ''}`}
                  onClick={() => setMondeSubTab('tour')}
                >
                  🗼 Tour (30)
                </button>
                <button
                  type="button"
                  className={`subtab-btn ${mondeSubTab === 'pvp' ? 'active' : ''}`}
                  onClick={() => setMondeSubTab('pvp')}
                >
                  ⚔️ PvP
                </button>
              </div>
            </section>

            {mondeSubTab === 'histoire' ? (
              <StoryPanel
                story={story}
                cardsById={CARDS_BY_ID}
                skillsById={catalog.skills}
                deck={state.deck}
                clearedStages={state.clearedStages}
                pveLevel={state.user.pveLevel}
                pveXp={state.user.pveXp}
                dailyRuns={state.user.dailyStoryRuns}
                dailyLimit={state.user.dailyStoryLimit}
                busy={busyAction}
                onGoDeckBuilder={() => {
                  setTab('bureau');
                  setBureauSubTab('deck');
                }}
                onLaunchBattle={handleLaunchStoryBattle}
              />
            ) : mondeSubTab === 'tour' ? (
              <TowerPanel
                myTelegramId={state.user.telegramId}
                deck={state.deck}
                cardsById={CARDS_BY_ID}
                skillsById={catalog.skills}
                onGoDeckBuilder={() => {
                  setTab('bureau');
                  setBureauSubTab('deck');
                }}
                onTowerBattleDone={({ title, battle, rewards, boosters }) => {
                  setActiveBattle({ stageTitle: title, battle, rewards });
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
            ) : (
              <PvpPanel
                deck={state.deck}
                cardsById={CARDS_BY_ID}
                skillsById={catalog.skills}
                initialRoomCode={pendingPvpRoom}
                onClearInitialRoom={() => setPendingPvpRoom(null)}
                onGoDeckBuilder={() => {
                  setTab('bureau');
                  setBureauSubTab('deck');
                }}
                onShowBattle={(title, battle, winnerLabel, subtitle) => {
                  setActiveBattle({
                    stageTitle: title,
                    battle,
                    pvpSummary: { winnerLabel, subtitle },
                  });
                }}
              />
            )}
          </>
        )}
      </main>

      {/* Info-bulle d'appui long (Option A) */}
      {heldSkill && (
        <div className="skill-tooltip" role="tooltip">
          <div className="skill-tooltip-title">
            {heldSkill.card.name} —{' '}
            {heldSkill.active
              ? `${heldSkill.active.icon} ${heldSkill.active.name} (Énergie ${heldSkill.card.energyCost})`
              : '💪 Carte Pures Stats'}
          </div>
          <div className="skill-tooltip-desc">
            {heldSkill.active
              ? heldSkill.active.shortDesc
              : 'Pas de compétence active : tout le budget passe en stats brutes (PV/ATQ/VIT).'}
            {heldSkill.passive && (
              <div style={{ marginTop: 6, color: 'var(--joe-yellow)' }}>
                <strong>Passif ({heldSkill.passive.name}) :</strong> {heldSkill.passive.shortDesc}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modale Ouverture de Booster style Pokémon TCG Pocket */}
      {openingPack && (
        <BoosterOpeningModal
          title={openingPack.title}
          drawn={openingPack.cards}
          cardsById={CARDS_BY_ID}
          onClose={() => setOpeningPack(null)}
        />
      )}

      {/* Modale Replay Combat 5v5 */}
      {activeBattle && (
        <BattleReplayModal
          stageTitle={activeBattle.stageTitle}
          battle={activeBattle.battle}
          rewards={activeBattle.rewards}
          pvpSummary={activeBattle.pvpSummary}
          cardsById={CARDS_BY_ID}
          skillsById={catalog.skills}
          onClose={() => setActiveBattle(null)}
        />
      )}

      {/* Modale détail Full d'une carte */}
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
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 2 }}>
                {selectedCard.id} · Score équilibrage {selectedCard.powerScore}
              </div>

              {getSkill(selectedCard.activeSkillId) && (
                <p style={{ margin: '8px 0 0', fontSize: '0.84rem', lineHeight: 1.4 }}>
                  {getSkill(selectedCard.activeSkillId)?.icon}{' '}
                  <strong>{getSkill(selectedCard.activeSkillId)?.name} :</strong>{' '}
                  {getSkill(selectedCard.activeSkillId)?.shortDesc}
                </p>
              )}
              {getSkill(selectedCard.passiveSkillId) && (
                <p style={{ margin: '5px 0 0', fontSize: '0.84rem', lineHeight: 1.4 }}>
                  <strong>Passif ({getSkill(selectedCard.passiveSkillId)?.name}) :</strong>{' '}
                  {getSkill(selectedCard.passiveSkillId)?.shortDesc}
                </p>
              )}

              {tokenNotice && (
                <p style={{ margin: '8px 0 0', fontSize: '0.8rem', fontWeight: 700, color: 'var(--joe-green)' }}>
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

      {/* Modale Boutique Jetons (dépenser les jetons recyclés) */}
      {showTokenShop && state && (
        <div className="modal-backdrop" onClick={() => setShowTokenShop(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header" style={{ marginBottom: 0 }}>
              <h3 className="panel-title">🪙 Boutique Jetons ({state.user.recycleTokens} 🪙)</h3>
              <button type="button" className="chip" onClick={() => setShowTokenShop(false)}>
                ✕
              </button>
            </div>

            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
              Valeur de recyclage : ● +1 · ◆ +3 · ★ +8 · ★★ +20 · 👑 +40 jetons.
            </p>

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
                ? '🎺 15 jetons → +1 Booster aléatoire'
                : `15 jetons requis pour 1 Booster (${state.user.recycleTokens}/15)`}
            </button>

            <div>
              <div className="panel-meta" style={{ marginBottom: 6 }}>
                ● Finir une Commune manquante (10 jetons) :
              </div>
              {missingCommons.length === 0 ? (
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--joe-green)', fontWeight: 700 }}>
                  Tu as déjà toutes les Communes du Set !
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

      {/* Navigation basse : 4 lieux étudiants */}
      <nav className="bottom-nav" aria-label="Lieux étudiants">
        <button
          type="button"
          className={`nav-item ${tab === 'chambre' ? 'active' : ''}`}
          onClick={() => setTab('chambre')}
        >
          <span className="nav-icon">🛏️</span>
          <span>Chambre</span>
        </button>
        <button
          type="button"
          className={`nav-item ${tab === 'bureau' ? 'active' : ''}`}
          onClick={() => setTab('bureau')}
        >
          <span className="nav-icon">📚</span>
          <span>Bureau</span>
        </button>
        <button
          type="button"
          className={`nav-item ${tab === 'coloc' ? 'active' : ''}`}
          onClick={() => setTab('coloc')}
        >
          <span className="nav-icon">🛋️</span>
          <span>Coloc</span>
        </button>
        <button
          type="button"
          className={`nav-item ${tab === 'monde' ? 'active' : ''}`}
          onClick={() => setTab('monde')}
        >
          <span className="nav-icon">🗺️</span>
          <span>Monde</span>
        </button>
      </nav>
    </div>
  );
};

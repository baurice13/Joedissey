import React, { useEffect, useMemo, useRef, useState } from 'react';
import type {
  CardData,
  FormationSlot,
  SkillDefinition,
  StoryCatalog,
  StoryDialogueLine,
  StoryFactionId,
  StoryInstrumentId,
  StoryStageDef,
} from '../../../shared/types';
import { getCardImageUrl } from '../api/serverless';
import {
  STORY_FACTIONS,
  formatStoryText,
  getGlobalStoryMapBg,
  getStoryMapBg,
  resolveStageLines,
} from '../data/story-characters';
import { CardHoldPreview, useCardHold } from './CardHoldPreview';
import { PcsQuizModal } from './PcsQuizModal';
import { StoryCinematicModal } from './StoryCinematicModal';
import {
  TeamPrepBoard,
  buildFormationSlots,
  loadLastLineup,
} from './TeamPrepBoard';

interface StoryPanelProps {
  story: StoryCatalog;
  cardsById: Record<string, CardData>;
  skillsById: Record<string, SkillDefinition>;
  deck: string[];
  clearedStages: string[];
  storyFaction: StoryFactionId | null;
  storyInstrument?: StoryInstrumentId | null;
  isDevAdmin?: boolean;
  pveLevel: number;
  pveXp: number;
  dailyRuns: number;
  dailyLimit: number;
  busy: boolean;
  onBack: () => void;
  onGoDeckBuilder: () => void;
  onChooseFaction: (faction: StoryFactionId) => Promise<StoryFactionId>;
  onOpenInstrumentQuiz?: () => void;
  onLaunchBattle: (stage: StoryStageDef, playerSlots: FormationSlot[]) => Promise<void>;
}

interface ActiveCinematicState {
  title: string;
  subtitle: string;
  lines: StoryDialogueLine[];
  finishLabel: string;
  onDone: () => void;
}

/**
 * Calcule des coordonnées en serpentin du bas (index 0) vers le haut (dernier index)
 * pour n'importe quel nombre de stages (3, 10, etc.) dans un canvas vertical.
 */
function computeStagePoints(count: number, trackHeight: number) {
  const xPattern = [28, 68, 34, 66];
  const bottomPad = 96;
  const topPad = 156;
  const usableH = Math.max(200, trackHeight - bottomPad - topPad);
  const stepY = count > 1 ? usableH / (count - 1) : 0;

  return Array.from({ length: count }, (_, idx) => {
    const leftPct = xPattern[idx % xPattern.length];
    const yPx = trackHeight - bottomPad - idx * stepY;
    const xSvg = (leftPct / 100) * 360;
    return { leftPct, yPx, xSvg };
  });
}

function buildSmoothPath(points: Array<{ xSvg: number; yPx: number }>): string {
  if (points.length === 0) return '';
  let d = `M ${points[0].xSvg} ${points[0].yPx}`;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const cur = points[i];
    const midY = (prev.yPx + cur.yPx) / 2;
    d += ` C ${prev.xSvg} ${midY}, ${cur.xSvg} ${midY}, ${cur.xSvg} ${cur.yPx}`;
  }
  return d;
}

export const StoryPanel: React.FC<StoryPanelProps> = ({
  story,
  cardsById,
  skillsById,
  deck,
  clearedStages,
  storyFaction,
  storyInstrument = null,
  isDevAdmin = false,
  pveLevel,
  dailyRuns,
  dailyLimit,
  busy,
  onBack,
  onGoDeckBuilder,
  onChooseFaction,
  onOpenInstrumentQuiz,
  onLaunchBattle,
}) => {
  const clearedSet = useMemo(() => new Set(clearedStages), [clearedStages]);

  // Chapitre en cours = premier chapitre avec un stage non battu (sinon dernier chapitre)
  const currentChapterIdx = useMemo(() => {
    const idx = story.chapters.findIndex((ch) =>
      ch.stages.some((st) => !clearedSet.has(st.id)),
    );
    return idx >= 0 ? idx : Math.max(0, story.chapters.length - 1);
  }, [story.chapters, clearedSet]);

  const [chapterIdx, setChapterIdx] = useState(currentChapterIdx);
  const hasUserSwitchedChapterRef = useRef(false);

  useEffect(() => {
    if (!hasUserSwitchedChapterRef.current) {
      setChapterIdx(currentChapterIdx);
    }
  }, [currentChapterIdx]);

  const [mapMode, setMapMode] = useState<'chapter' | 'world'>('chapter');
  const [adminUnlockAll, setAdminUnlockAll] = useState<boolean>(isDevAdmin);
  const [showChapterPicker, setShowChapterPicker] = useState(false);
  const [selectedStage, setSelectedStage] = useState<StoryStageDef | null>(null);
  const [pendingQuizStage, setPendingQuizStage] = useState<StoryStageDef | null>(null);
  const [formation, setFormation] = useState<'2-3' | '3-2'>('2-3');
  const [slotCardIds, setSlotCardIds] = useState<(string | null)[]>([
    null,
    null,
    null,
    null,
    null,
  ]);
  const [prepError, setPrepError] = useState<string | null>(null);
  const [previewCard, setPreviewCard] = useState<CardData | null>(null);
  const [activeCinematic, setActiveCinematic] = useState<ActiveCinematicState | null>(null);
  const [seenIntroSession, setSeenIntroSession] = useState<Record<string, boolean>>({});

  const worldScrollRef = useRef<HTMLDivElement | null>(null);
  const chapterScrollRef = useRef<HTMLDivElement | null>(null);

  const chapter = story.chapters[chapterIdx] || story.chapters[0];
  const remainingRuns = Math.max(0, dailyLimit - dailyRuns);
  const chapterBg = getStoryMapBg(chapter.mapBgKey);
  const globalBg = getGlobalStoryMapBg();

  // Déblocage séquentiel : un stage est débloqué si c'est le 1er ou si le précédent est battu (ou adminUnlockAll)
  const { unlockedStageIds, unlockedChapterIds } = useMemo(() => {
    const stageSet = new Set<string>();
    const chapterSet = new Set<string>();
    let prevCleared = true;
    for (const ch of story.chapters) {
      let chapterUnlocked = false;
      for (const st of ch.stages) {
        if (prevCleared || (isDevAdmin && adminUnlockAll)) {
          stageSet.add(st.id);
          chapterUnlocked = true;
        }
        prevCleared = clearedSet.has(st.id);
      }
      if (chapterUnlocked) {
        chapterSet.add(ch.id);
      }
    }
    return { unlockedStageIds: stageSet, unlockedChapterIds: chapterSet };
  }, [story.chapters, clearedSet, isDevAdmin, adminUnlockAll]);

  const nextStageId = useMemo(() => {
    for (const ch of story.chapters) {
      for (const st of ch.stages) {
        if (!clearedSet.has(st.id)) return st.id;
      }
    }
    return null;
  }, [story.chapters, clearedSet]);

  const trackHeight = useMemo(
    () => Math.max(490, chapter.stages.length * 108 + 150),
    [chapter.stages.length],
  );
  const stagePoints = useMemo(
    () => computeStagePoints(chapter.stages.length, trackHeight),
    [chapter.stages.length, trackHeight],
  );
  const trailPath = useMemo(() => buildSmoothPath(stagePoints), [stagePoints]);
  const clearedTrailPath = useMemo(() => {
    let lastClearedIdx = -1;
    chapter.stages.forEach((st, idx) => {
      if (clearedSet.has(st.id)) lastClearedIdx = idx;
    });
    if (lastClearedIdx < 0) return '';
    const endIdx = Math.min(chapter.stages.length - 1, lastClearedIdx + 1);
    return buildSmoothPath(stagePoints.slice(0, endIdx + 1));
  }, [chapter.stages, clearedSet, stagePoints]);

  // Auto-scroll sur la grande carte (en bas = Chapitre 1)
  useEffect(() => {
    if (mapMode === 'world' && worldScrollRef.current) {
      worldScrollRef.current.scrollTop = worldScrollRef.current.scrollHeight;
    }
  }, [mapMode]);

  // Auto-scroll sur la carte du chapitre pour centrer le prochain combat à faire (ou le bas)
  useEffect(() => {
    if (mapMode !== 'chapter' || !chapterScrollRef.current) return;
    const el = chapterScrollRef.current;
    const nextIdxInChapter = chapter.stages.findIndex((s) => s.id === nextStageId);
    if (nextIdxInChapter >= 0 && stagePoints[nextIdxInChapter]) {
      const targetY = stagePoints[nextIdxInChapter].yPx;
      el.scrollTop = Math.max(0, targetY - el.clientHeight * 0.55);
    } else {
      el.scrollTop = el.scrollHeight;
    }
  }, [mapMode, chapter.id, nextStageId, stagePoints]);

  const chosenSlots: FormationSlot[] = useMemo(
    () => buildFormationSlots(formation, slotCardIds),
    [formation, slotCardIds],
  );

  const openPrepModalDirectly = (stage: StoryStageDef) => {
    if (deck.length !== 10) {
      onGoDeckBuilder();
      return;
    }
    const saved = loadLastLineup(deck);
    setSelectedStage(stage);
    setFormation(saved.formation);
    setPrepError(null);
    setSlotCardIds(saved.cardIds);
  };

  const launchIntroOrPrep = (stage: StoryStageDef, factionOverride?: StoryFactionId | null) => {
    const activeFaction = factionOverride !== undefined ? factionOverride : storyFaction;
    const isCleared = clearedSet.has(stage.id);
    const resolvedIntro = resolveStageLines(stage.intro, activeFaction);
    if (!isCleared && resolvedIntro.length > 0 && !seenIntroSession[stage.id]) {
      setSeenIntroSession((prev) => ({ ...prev, [stage.id]: true }));
      setActiveCinematic({
        title: `${stage.number} · ${stage.title}`,
        subtitle: 'Introduction',
        lines: resolvedIntro,
        finishLabel: deck.length === 10 ? '⚔️ Préparer le combat' : '🃏 Créer mon Deck',
        onDone: () => {
          setActiveCinematic(null);
          openPrepModalDirectly(stage);
        },
      });
      return;
    }
    openPrepModalDirectly(stage);
  };

  const handleClickStage = (stage: StoryStageDef) => {
    if (!unlockedStageIds.has(stage.id)) return;
    if (stage.requiresFaction && !storyFaction) {
      setPendingQuizStage(stage);
      return;
    }
    launchIntroOrPrep(stage);
  };

  const handleConfirmQuizFaction = async (faction: StoryFactionId) => {
    const confirmed = await onChooseFaction(faction);
    const stageToOpen = pendingQuizStage;
    setPendingQuizStage(null);
    if (stageToOpen) {
      launchIntroOrPrep(stageToOpen, confirmed);
    }
  };

  const replayStageCinematic = (stage: StoryStageDef, kind: 'intro' | 'outro') => {
    const rawLines = kind === 'intro' ? stage.intro : stage.outro;
    const lines = resolveStageLines(rawLines, storyFaction);
    if (lines.length === 0) return;
    setActiveCinematic({
      title: `${stage.number} · ${stage.title}`,
      subtitle: kind === 'intro' ? 'Cinématique — Intro' : 'Cinématique — Victoire',
      lines,
      finishLabel: 'Retour',
      onDone: () => setActiveCinematic(null),
    });
  };

  const bindEnemyHold = useCardHold<CardData>(
    (card) => setPreviewCard(card),
    (card) => setPreviewCard(card),
    () => setPreviewCard(null),
    120,
  );

  const canFight = chosenSlots.length === 5;

  const handleStart = async () => {
    if (!selectedStage || !canFight) return;
    setPrepError(null);
    try {
      await onLaunchBattle(selectedStage, chosenSlots);
      setSelectedStage(null);
    } catch (err) {
      setPrepError(err instanceof Error ? err.message : String(err));
    }
  };

  const chapterClearedCount = chapter.stages.filter((s) => clearedSet.has(s.id)).length;
  const reversedChapters = useMemo(() => [...story.chapters].reverse(), [story.chapters]);
  const factionMeta = storyFaction ? STORY_FACTIONS[storyFaction] : null;

  return (
    <>
      <div className="scene-screen">
        {/* Barre haute minimaliste */}
        <div className="scene-topbar">
          <button type="button" className="chip" onClick={onBack}>
            ← Monde
          </button>
          <div className="scene-topbar-title">Histoire</div>
          <span className="status-badge">
            ⚡ {remainingRuns}/{dailyLimit} · Niv.{pveLevel}
          </span>
        </div>

        {/* Vue 1 : Carte par chapitre (scrollable vers le haut si 10 stages) */}
        {mapMode === 'chapter' && (
          <div className={`scene-canvas histoire-scene histoire-theme-${chapter.id}`}>
            {/* Barre flottante : Sélecteur chapitre + bouton Grande Carte */}
            <div className="story-map-controls">
              <button
                type="button"
                className="hotspot-pill chapter-btn-inline"
                onClick={() => setShowChapterPicker((v) => !v)}
              >
                📖 Ch.{chapter.number} · {chapter.title} ({chapterClearedCount}/
                {chapter.stages.length}) ▾
              </button>

              <button
                type="button"
                className="hotspot-pill map-mode-btn"
                onClick={() => {
                  setShowChapterPicker(false);
                  setMapMode('world');
                }}
                title="Voir la grande carte des chapitres"
              >
                🗺️ Carte
              </button>
            </div>

            {showChapterPicker && (
              <div className="chapter-dropdown">
                {story.chapters.map((ch, idx) => {
                  const done = ch.stages.filter((s) => clearedSet.has(s.id)).length;
                  const chUnlocked = unlockedChapterIds.has(ch.id);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      disabled={!chUnlocked}
                      className={`chapter-opt ${idx === chapterIdx ? 'active' : ''} ${
                        !chUnlocked ? 'locked' : ''
                      }`}
                      onClick={() => {
                        if (!chUnlocked) return;
                        hasUserSwitchedChapterRef.current = true;
                        setChapterIdx(idx);
                        setShowChapterPicker(false);
                      }}
                    >
                      <span>
                        {!chUnlocked ? '🔒 ' : ''}Chapitre {ch.number} — {ch.title}
                      </span>
                      <span className="chapter-opt-count">
                        {chUnlocked ? `${done}/${ch.stages.length}` : 'Verrouillé'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Sous-titre narratif + badge famille PCS + toggle admin test */}
            <div className="story-chapter-subtitle">
              <span>
                {chapter.subtitle}
                {chapter.id === 'ch1' && factionMeta ? ` · 🎩 ${factionMeta.name}` : ''}
              </span>
              {isDevAdmin && (
                <button
                  type="button"
                  className="story-admin-toggle"
                  onClick={() => setAdminUnlockAll((v) => !v)}
                >
                  {adminUnlockAll ? '🔓 Test (tout ouvert)' : '🔒 Vue joueur'}
                </button>
              )}
            </div>

            {/* Zone scrollable verticale du chapitre */}
            <div ref={chapterScrollRef} className="story-chapter-scroll">
              <div
                className="story-chapter-track"
                style={{
                  height: `${trackHeight}px`,
                  ...(chapterBg
                    ? {
                        backgroundImage: `url(${chapterBg})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'bottom center',
                      }
                    : {}),
                }}
              >
                <svg
                  className="story-trail-svg"
                  viewBox={`0 0 360 ${trackHeight}`}
                  preserveAspectRatio="none"
                >
                  <path
                    d={trailPath}
                    fill="none"
                    stroke="rgba(29,27,24,0.28)"
                    strokeWidth="4"
                    strokeDasharray="10 10"
                    strokeLinecap="round"
                  />
                  {clearedTrailPath && (
                    <path
                      d={clearedTrailPath}
                      fill="none"
                      stroke="#2b8a3e"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  )}
                </svg>

                {chapter.stages.map((stage, idx) => {
                  const pt = stagePoints[idx];
                  const cleared = clearedSet.has(stage.id);
                  const unlocked = unlockedStageIds.has(stage.id);
                  const isBoss = idx === chapter.stages.length - 1;
                  const isNext = stage.id === nextStageId;
                  const showRewardTag =
                    !cleared && (stage.exclusiveCardId || (stage.firstClearBoosters || 0) >= 2);
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      className={`map-node ${cleared ? 'cleared' : ''} ${isBoss ? 'boss' : ''} ${
                        isNext ? 'next-target' : ''
                      } ${!unlocked ? 'locked' : ''}`}
                      style={{ left: `${pt.leftPct}%`, top: `${pt.yPx}px` }}
                      disabled={busy || !unlocked}
                      onClick={() => handleClickStage(stage)}
                    >
                      {showRewardTag && (
                        <span className="map-node-reward-tag">
                          {stage.exclusiveCardId ? '👑 Exclusive' : `🎁 ×${stage.firstClearBoosters}`}
                        </span>
                      )}
                      <span className="map-node-mark">
                        {!unlocked ? '🔒' : cleared ? '✓' : isBoss ? '👑' : '✕'}
                      </span>
                      <span className="map-node-label">
                        {stage.number} · {stage.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Navigation rapide entre chapitres en bas */}
            <div className="story-chapter-nav">
              <button
                type="button"
                className="chip"
                disabled={chapterIdx <= 0}
                onClick={() => {
                  hasUserSwitchedChapterRef.current = true;
                  setChapterIdx((i) => Math.max(0, i - 1));
                }}
              >
                ◀ Ch.{Math.max(1, chapter.number - 1)}
              </button>
              <button
                type="button"
                className="chip"
                disabled={
                  chapterIdx >= story.chapters.length - 1 ||
                  !unlockedChapterIds.has(story.chapters[chapterIdx + 1]?.id || '')
                }
                onClick={() => {
                  const nextCh = story.chapters[chapterIdx + 1];
                  if (!nextCh || !unlockedChapterIds.has(nextCh.id)) return;
                  hasUserSwitchedChapterRef.current = true;
                  setChapterIdx((i) => Math.min(story.chapters.length - 1, i + 1));
                }}
              >
                {chapterIdx < story.chapters.length - 1 &&
                !unlockedChapterIds.has(story.chapters[chapterIdx + 1]?.id || '')
                  ? `🔒 Ch.${chapter.number + 1}`
                  : `Ch.${Math.min(story.chapters.length, chapter.number + 1)} ▶`}
              </button>
            </div>

            {deck.length !== 10 && (
              <button
                type="button"
                className="hotspot-pill bottom-cta"
                onClick={onGoDeckBuilder}
              >
                🃏 Crée ton Deck (10 cartes) dans le Bureau
              </button>
            )}
          </div>
        )}

        {/* Vue 2 : Grande carte globale scrollable vers le haut — chapitres alignés */}
        {mapMode === 'world' && (
          <div className="scene-canvas story-world-wrapper">
            <div className="story-map-controls">
              <div className="hotspot-pill chapter-btn-inline" style={{ pointerEvents: 'none' }}>
                🗺️ Grande Carte — Monte vers le sommet ↑
              </div>
              <button
                type="button"
                className="hotspot-pill map-mode-btn"
                onClick={() => setMapMode('chapter')}
              >
                📖 Chapitre
              </button>
            </div>

            <div
              ref={worldScrollRef}
              className="story-world-scroll"
              style={
                globalBg
                  ? {
                      backgroundImage: `url(${globalBg})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'bottom center',
                    }
                  : undefined
              }
            >
              <div className="story-world-chapters">
                {reversedChapters.map((ch, revIdx) => {
                  const originalIdx = story.chapters.findIndex((c) => c.id === ch.id);
                  const chCleared = ch.stages.filter((s) => clearedSet.has(s.id)).length;
                  const chUnlocked = unlockedChapterIds.has(ch.id);
                  const isDone = chCleared === ch.stages.length;
                  const isCurrent = originalIdx === currentChapterIdx && chUnlocked;
                  const isLastInList = revIdx === reversedChapters.length - 1;
                  return (
                    <React.Fragment key={ch.id}>
                      <button
                        type="button"
                        disabled={!chUnlocked}
                        className={`story-world-chapter-node histoire-theme-${ch.id} ${
                          isDone ? 'cleared' : ''
                        } ${isCurrent ? 'current' : ''} ${!chUnlocked ? 'locked' : ''}`}
                        onClick={() => {
                          if (!chUnlocked) return;
                          hasUserSwitchedChapterRef.current = true;
                          setChapterIdx(originalIdx);
                          setMapMode('chapter');
                        }}
                      >
                        <div className="story-world-chapter-pin">
                          {!chUnlocked ? '🔒' : isDone ? '✓' : isCurrent ? '★' : ch.number}
                        </div>
                        <div className="story-world-chapter-body">
                          <div className="story-world-chapter-top">
                            <span className="story-world-chapter-kicker">
                              Chapitre {ch.number}
                            </span>
                            <span className="story-world-band-count">
                              {chUnlocked ? `${chCleared}/${ch.stages.length}` : 'Verrouillé'}
                            </span>
                          </div>
                          <div className="story-world-chapter-title">{ch.title}</div>
                          <div className="story-world-chapter-sub">{ch.subtitle}</div>
                        </div>
                      </button>

                      {!isLastInList && (
                        <div className="story-world-connector" aria-hidden="true" />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modale de préparation 5v5 + accès Revoir Cinématiques */}
      {selectedStage && (
        <div className="modal-backdrop" onClick={() => !busy && setSelectedStage(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="panel-header" style={{ marginBottom: 0 }}>
              <h3 className="panel-title">
                {selectedStage.number} · {selectedStage.title}
              </h3>
              <button
                type="button"
                className="close-icon-btn"
                aria-label="Fermer"
                disabled={busy}
                onClick={() => setSelectedStage(null)}
              />
            </div>

            <div className="story-reward-strip">
              {clearedSet.has(selectedStage.id) ? (
                <span>✓ Déjà validé · +{selectedStage.xpReward} XP PvE</span>
              ) : (
                <span>
                  🎁 1re victoire : +{selectedStage.xpReward} XP
                  {selectedStage.firstClearBoosters > 0
                    ? ` · +${selectedStage.firstClearBoosters} booster${
                        selectedStage.firstClearBoosters > 1 ? 's' : ''
                      }`
                    : ''}
                  {selectedStage.exclusiveCardId ? ' · 👑 Carte Exclusive' : ''}
                  {selectedStage.triggersInstrumentQuiz && !storyInstrument
                    ? ' · 🎺 Quiz Instrument (+1 carte)'
                    : ''}
                </span>
              )}
            </div>

            {selectedStage.triggersInstrumentQuiz &&
              clearedSet.has(selectedStage.id) &&
              !storyInstrument &&
              onOpenInstrumentQuiz && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setSelectedStage(null);
                    onOpenInstrumentQuiz();
                  }}
                >
                  🎺 Faire mon quiz d’instrument (carte offerte !)
                </button>
              )}

            <div className="story-dialogue">
              <div className="story-dialogue-head">
                <div className="story-speaker">
                  💬 {formatStoryText(selectedStage.speaker, storyFaction)}
                </div>
                <div className="story-replay-btns">
                  {selectedStage.intro && selectedStage.intro.length > 0 && (
                    <button
                      type="button"
                      className="chip story-cine-chip"
                      onClick={() => replayStageCinematic(selectedStage, 'intro')}
                    >
                      🎬 Intro
                    </button>
                  )}
                  {clearedSet.has(selectedStage.id) &&
                    selectedStage.outro &&
                    selectedStage.outro.length > 0 && (
                      <button
                        type="button"
                        className="chip story-cine-chip"
                        onClick={() => replayStageCinematic(selectedStage, 'outro')}
                      >
                        🎬 Fin
                      </button>
                    )}
                </div>
              </div>
              <div className="story-quote">
                « {formatStoryText(selectedStage.dialogue, storyFaction)} »
              </div>
            </div>

            <div>
              <div className="panel-meta" style={{ marginBottom: 6 }}>
                Équipe adverse (×{selectedStage.enemyStatMult} · appui long = voir) :
              </div>
              <div className="mini-lineup">
                {selectedStage.enemySlots.map((slot, i) => {
                  const c = cardsById[slot.cardId];
                  return (
                    <div
                      key={`${slot.cardId}-${i}`}
                      className={`mini-lineup-item ${slot.row}`}
                      {...(c ? bindEnemyHold(c) : {})}
                    >
                      {c && (
                        <img src={getCardImageUrl(c.thumbPath)} alt={c.name} draggable={false} />
                      )}
                      <span>{slot.row === 'front' ? 'AV' : 'AR'}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <TeamPrepBoard
              deck={deck}
              cardsById={cardsById}
              formation={formation}
              slotCardIds={slotCardIds}
              onChangeFormation={setFormation}
              onChangeSlots={(next) => {
                setPrepError(null);
                setSlotCardIds(next);
              }}
              onPreviewCard={setPreviewCard}
            />

            {prepError && (
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--joe-red)' }}>
                {prepError}
              </div>
            )}

            <button
              type="button"
              className="btn btn-primary"
              disabled={!canFight || busy}
              onClick={() => void handleStart()}
            >
              {busy
                ? 'Simulation…'
                : canFight
                  ? '⚔️ Lancer le combat 5v5'
                  : `Place encore ${5 - chosenSlots.length} carte(s)`}
            </button>
          </div>
        </div>
      )}

      {/* Mini-quiz du Choixpeau du PCS (anti-blocage si fermé avant la fin) */}
      {pendingQuizStage && (
        <PcsQuizModal
          busy={busy}
          onConfirmFaction={handleConfirmQuizFaction}
          onCancel={() => setPendingQuizStage(null)}
        />
      )}

      {/* Lecteur de cinématique (Intro ou Revoir) */}
      {activeCinematic && (
        <StoryCinematicModal
          title={activeCinematic.title}
          subtitle={activeCinematic.subtitle}
          lines={activeCinematic.lines}
          cardsById={cardsById}
          finishLabel={activeCinematic.finishLabel}
          onComplete={activeCinematic.onDone}
        />
      )}

      <CardHoldPreview
        card={previewCard}
        skillsById={skillsById}
        onClose={() => setPreviewCard(null)}
      />
    </>
  );
};

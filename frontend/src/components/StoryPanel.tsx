import React, { useEffect, useMemo, useRef, useState } from 'react';
import type {
  CardData,
  FormationSlot,
  SkillDefinition,
  StoryCatalog,
  StoryDialogueLine,
  StoryStageDef,
} from '../../../shared/types';
import { getCardImageUrl } from '../api/serverless';
import { getGlobalStoryMapBg, getStoryMapBg } from '../data/story-characters';
import { CardHoldPreview, useCardHold } from './CardHoldPreview';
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
  pveLevel: number;
  pveXp: number;
  dailyRuns: number;
  dailyLimit: number;
  busy: boolean;
  onBack: () => void;
  onGoDeckBuilder: () => void;
  onLaunchBattle: (stage: StoryStageDef, playerSlots: FormationSlot[]) => Promise<void>;
}

const DEFAULT_NODE_POSITIONS = [
  { left: 28, top: 76 },
  { left: 66, top: 52 },
  { left: 34, top: 27 },
];

interface ActiveCinematicState {
  title: string;
  subtitle: string;
  lines: StoryDialogueLine[];
  finishLabel: string;
  onDone: () => void;
}

export const StoryPanel: React.FC<StoryPanelProps> = ({
  story,
  cardsById,
  skillsById,
  deck,
  clearedStages,
  pveLevel,
  dailyRuns,
  dailyLimit,
  busy,
  onBack,
  onGoDeckBuilder,
  onLaunchBattle,
}) => {
  const clearedSet = useMemo(() => new Set(clearedStages), [clearedStages]);

  // Ouvre par défaut sur le chapitre du prochain stage non battu
  const initialChapterIdx = useMemo(() => {
    const idx = story.chapters.findIndex((ch) =>
      ch.stages.some((st) => !clearedSet.has(st.id)),
    );
    return idx >= 0 ? idx : Math.max(0, story.chapters.length - 1);
  }, [story.chapters, clearedSet]);

  const [chapterIdx, setChapterIdx] = useState(initialChapterIdx);
  const [mapMode, setMapMode] = useState<'chapter' | 'world'>('chapter');
  const [showChapterPicker, setShowChapterPicker] = useState(false);
  const [selectedStage, setSelectedStage] = useState<StoryStageDef | null>(null);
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
  // Mémorise les intros déjà vues dans cette session pour ne pas les rejouer si on rouvre le même stage
  const [seenIntroSession, setSeenIntroSession] = useState<Record<string, boolean>>({});

  const worldScrollRef = useRef<HTMLDivElement | null>(null);

  // En mode Grande Carte, on démarre en bas (Chapitre 1) pour scroller vers le haut
  useEffect(() => {
    if (mapMode === 'world' && worldScrollRef.current) {
      const el = worldScrollRef.current;
      el.scrollTop = el.scrollHeight;
    }
  }, [mapMode]);

  const chapter = story.chapters[chapterIdx] || story.chapters[0];
  const remainingRuns = Math.max(0, dailyLimit - dailyRuns);
  const chapterBg = getStoryMapBg(chapter.mapBgKey);
  const globalBg = getGlobalStoryMapBg();

  // Premier stage non encore battu dans toute l'histoire (mis en avant avec un halo)
  const nextStageId = useMemo(() => {
    for (const ch of story.chapters) {
      for (const st of ch.stages) {
        if (!clearedSet.has(st.id)) return st.id;
      }
    }
    return null;
  }, [story.chapters, clearedSet]);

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

  const handleClickStage = (stage: StoryStageDef) => {
    const isCleared = clearedSet.has(stage.id);
    const hasIntro = Boolean(stage.intro && stage.intro.length > 0);
    if (!isCleared && hasIntro && !seenIntroSession[stage.id]) {
      setSeenIntroSession((prev) => ({ ...prev, [stage.id]: true }));
      setActiveCinematic({
        title: `${stage.number} · ${stage.title}`,
        subtitle: 'Introduction',
        lines: stage.intro!,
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

  const replayStageCinematic = (stage: StoryStageDef, kind: 'intro' | 'outro') => {
    const lines = kind === 'intro' ? stage.intro : stage.outro;
    if (!lines || lines.length === 0) return;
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
  // Pour la grande carte, on affiche du haut (dernier chapitre) vers le bas (Chapitre 1)
  const reversedChapters = useMemo(() => [...story.chapters].reverse(), [story.chapters]);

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

        {/* Vue 1 : Carte par chapitre */}
        {mapMode === 'chapter' && (
          <div
            className={`scene-canvas histoire-scene histoire-theme-${chapter.id}`}
            style={
              chapterBg
                ? {
                    backgroundImage: `url(${chapterBg})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }
                : undefined
            }
          >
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
                title="Voir la grande carte complète"
              >
                🗺️ Carte
              </button>
            </div>

            {showChapterPicker && (
              <div className="chapter-dropdown">
                {story.chapters.map((ch, idx) => {
                  const done = ch.stages.filter((s) => clearedSet.has(s.id)).length;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      className={`chapter-opt ${idx === chapterIdx ? 'active' : ''}`}
                      onClick={() => {
                        setChapterIdx(idx);
                        setShowChapterPicker(false);
                      }}
                    >
                      <span>
                        Chapitre {ch.number} — {ch.title}
                      </span>
                      <span className="chapter-opt-count">
                        {done}/{ch.stages.length}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Sous-titre narratif discret du chapitre */}
            <div className="story-chapter-subtitle">{chapter.subtitle}</div>

            {/* Chemin pointillé SVG */}
            <svg className="story-trail-svg" viewBox="0 0 360 520" preserveAspectRatio="none">
              <path
                d="M 100 395 C 165 360, 240 325, 238 270 C 236 215, 140 195, 122 140"
                fill="none"
                stroke="rgba(29,27,24,0.38)"
                strokeWidth="4"
                strokeDasharray="10 10"
                strokeLinecap="round"
              />
            </svg>

            {/* Nœuds de stages cliquables */}
            {chapter.stages.map((stage, idx) => {
              const pos = stage.mapPos || DEFAULT_NODE_POSITIONS[idx] || { left: 50, top: 50 };
              const cleared = clearedSet.has(stage.id);
              const isBoss = idx === chapter.stages.length - 1;
              const isNext = stage.id === nextStageId;
              return (
                <button
                  key={stage.id}
                  type="button"
                  className={`map-node ${cleared ? 'cleared' : ''} ${isBoss ? 'boss' : ''} ${
                    isNext ? 'next-target' : ''
                  }`}
                  style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
                  disabled={busy}
                  onClick={() => handleClickStage(stage)}
                >
                  <span className="map-node-mark">
                    {cleared ? '✓' : isBoss ? '👑' : '✕'}
                  </span>
                  <span className="map-node-label">
                    {stage.number} · {stage.title}
                  </span>
                </button>
              );
            })}

            {/* Navigation rapide entre chapitres en bas */}
            <div className="story-chapter-nav">
              <button
                type="button"
                className="chip"
                disabled={chapterIdx <= 0}
                onClick={() => setChapterIdx((i) => Math.max(0, i - 1))}
              >
                ◀ Ch.{Math.max(1, chapter.number - 1)}
              </button>
              <button
                type="button"
                className="chip"
                disabled={chapterIdx >= story.chapters.length - 1}
                onClick={() =>
                  setChapterIdx((i) => Math.min(story.chapters.length - 1, i + 1))
                }
              >
                Ch.{Math.min(story.chapters.length, chapter.number + 1)} ▶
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

        {/* Vue 2 : Grande carte globale scrollable vers le haut (Chapitre 1 en bas → Chapitre 3 en haut) */}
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
                      backgroundSize: '100% auto',
                      backgroundPosition: 'bottom center',
                    }
                  : undefined
              }
            >
              <div className="story-world-track">
                {reversedChapters.map((ch) => {
                  const chBg = !globalBg ? getStoryMapBg(ch.mapBgKey) : null;
                  const chCleared = ch.stages.filter((s) => clearedSet.has(s.id)).length;
                  return (
                    <section
                      key={ch.id}
                      className={`story-world-band histoire-theme-${ch.id}`}
                      style={
                        chBg
                          ? {
                              backgroundImage: `url(${chBg})`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                            }
                          : undefined
                      }
                    >
                      <div className="story-world-band-header">
                        <span className="story-world-band-badge">
                          Chapitre {ch.number} · {ch.title}
                        </span>
                        <span className="story-world-band-count">
                          {chCleared}/{ch.stages.length}
                        </span>
                      </div>

                      <svg
                        className="story-trail-svg"
                        viewBox="0 0 360 320"
                        preserveAspectRatio="none"
                      >
                        <path
                          d="M 100 260 C 170 230, 240 200, 238 165 C 236 125, 140 110, 122 65"
                          fill="none"
                          stroke="rgba(29,27,24,0.38)"
                          strokeWidth="4"
                          strokeDasharray="10 10"
                          strokeLinecap="round"
                        />
                      </svg>

                      {ch.stages.map((stage, idx) => {
                        const pos =
                          stage.mapPos || DEFAULT_NODE_POSITIONS[idx] || { left: 50, top: 50 };
                        const cleared = clearedSet.has(stage.id);
                        const isBoss = idx === ch.stages.length - 1;
                        const isNext = stage.id === nextStageId;
                        return (
                          <button
                            key={stage.id}
                            type="button"
                            className={`map-node ${cleared ? 'cleared' : ''} ${
                              isBoss ? 'boss' : ''
                            } ${isNext ? 'next-target' : ''}`}
                            style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
                            disabled={busy}
                            onClick={() => handleClickStage(stage)}
                          >
                            <span className="map-node-mark">
                              {cleared ? '✓' : isBoss ? '👑' : '✕'}
                            </span>
                            <span className="map-node-label">
                              {stage.number} · {stage.title}
                            </span>
                          </button>
                        );
                      })}
                    </section>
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

            <div className="story-dialogue">
              <div className="story-dialogue-head">
                <div className="story-speaker">💬 {selectedStage.speaker}</div>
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
              <div className="story-quote">« {selectedStage.dialogue} »</div>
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

      <CardHoldPreview card={previewCard} skillsById={skillsById} />
    </>
  );
};

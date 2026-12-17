import React, { useMemo, useState } from 'react';
import type {
  CardData,
  FormationSlot,
  SkillDefinition,
  StoryCatalog,
  StoryStageDef,
} from '../../../shared/types';
import { getCardImageUrl } from '../api/serverless';
import { CardHoldPreview, useCardHold } from './CardHoldPreview';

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

const NODE_POSITIONS = [
  { left: '26%', top: '76%' },
  { left: '66%', top: '53%' },
  { left: '34%', top: '28%' },
];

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
  const [chapterIdx, setChapterIdx] = useState(0);
  const [showChapterPicker, setShowChapterPicker] = useState(false);
  const [selectedStage, setSelectedStage] = useState<StoryStageDef | null>(null);
  const [formation, setFormation] = useState<'2-3' | '3-2'>('2-3');
  const [chosenIds, setChosenIds] = useState<string[]>([]);
  const [prepError, setPrepError] = useState<string | null>(null);
  const [previewCard, setPreviewCard] = useState<CardData | null>(null);

  const clearedSet = useMemo(() => new Set(clearedStages), [clearedStages]);
  const chapter = story.chapters[chapterIdx] || story.chapters[0];
  const remainingRuns = Math.max(0, dailyLimit - dailyRuns);

  const frontSize = formation === '2-3' ? 2 : 3;
  const chosenSlots: FormationSlot[] = useMemo(
    () =>
      chosenIds.map((cardId, idx) => ({
        cardId,
        row: idx < frontSize ? 'front' : 'back',
      })),
    [chosenIds, frontSize],
  );

  const openStagePrep = (stage: StoryStageDef) => {
    if (deck.length !== 10) {
      onGoDeckBuilder();
      return;
    }
    setSelectedStage(stage);
    setFormation('2-3');
    setPrepError(null);
    setChosenIds(deck.slice(0, 5));
  };

  const toggleDeckCard = (cardId: string) => {
    setPrepError(null);
    if (chosenIds.includes(cardId)) {
      setChosenIds(chosenIds.filter((id) => id !== cardId));
      return;
    }
    if (chosenIds.length >= 5) {
      setPrepError('5 titulaires déjà choisis. Retire-en un pour le remplacer.');
      return;
    }
    setChosenIds([...chosenIds, cardId]);
  };

  const bindDeckHold = useCardHold<CardData>(
    (card) => toggleDeckCard(card.id),
    (card) => setPreviewCard(card),
    () => setPreviewCard(null),
  );

  const bindEnemyHold = useCardHold<CardData>(
    (card) => setPreviewCard(card),
    (card) => setPreviewCard(card),
    () => setPreviewCard(null),
    120,
  );

  const canFight = chosenIds.length === 5;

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

  return (
    <div className="scene-screen">
      {/* Barre haute minimaliste (concept1.pdf) */}
      <div className="scene-topbar">
        <button type="button" className="chip" onClick={onBack}>
          ← Monde
        </button>
        <div className="scene-topbar-title">Histoire</div>
        <span className="status-badge">
          ⚡ {remainingRuns}/{dailyLimit} · Niv.{pveLevel}
        </span>
      </div>

      {/* Carte au trésor interactive avec chemin pointillé et croix cliquables */}
      <div className="scene-canvas histoire-scene">
        {/* Sélecteur Chapitre en haut à gauche */}
        <button
          type="button"
          className="hotspot-pill chapter-btn"
          onClick={() => setShowChapterPicker((v) => !v)}
        >
          📖 Chapitre {chapter.number} · {chapter.title} ▾
        </button>

        {showChapterPicker && (
          <div className="chapter-dropdown">
            {story.chapters.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                className={`chapter-opt ${idx === chapterIdx ? 'active' : ''}`}
                onClick={() => {
                  setChapterIdx(idx);
                  setShowChapterPicker(false);
                }}
              >
                Chapitre {ch.number} — {ch.title}
              </button>
            ))}
          </div>
        )}

        {/* Chemin pointillé SVG */}
        <svg className="story-trail-svg" viewBox="0 0 360 520" preserveAspectRatio="none">
          <path
            d="M 95 400 C 165 365, 240 330, 238 275 C 236 220, 140 200, 122 145"
            fill="none"
            stroke="rgba(29,27,24,0.38)"
            strokeWidth="4"
            strokeDasharray="10 10"
            strokeLinecap="round"
          />
        </svg>

        {/* Croix / Pastilles de combats cliquables */}
        {chapter.stages.map((stage, idx) => {
          const pos = NODE_POSITIONS[idx] || { left: '50%', top: '50%' };
          const cleared = clearedSet.has(stage.id);
          const isBoss = idx === chapter.stages.length - 1;
          return (
            <button
              key={stage.id}
              type="button"
              className={`map-node ${cleared ? 'cleared' : ''} ${isBoss ? 'boss' : ''}`}
              style={{ left: pos.left, top: pos.top }}
              disabled={busy}
              onClick={() => openStagePrep(stage)}
            >
              <span className="map-node-mark">{cleared ? '✓' : isBoss ? '👑' : '✕'}</span>
              <span className="map-node-label">
                {stage.number} · {stage.title}
              </span>
            </button>
          );
        })}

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

      {/* Modale de préparation 5v5 + dialogue narratif */}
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
              <div className="story-speaker">💬 {selectedStage.speaker}</div>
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

            <div>
              <div className="subtabs" style={{ marginBottom: 8 }}>
                <button
                  type="button"
                  className={`subtab-btn ${formation === '2-3' ? 'active' : ''}`}
                  onClick={() => setFormation('2-3')}
                >
                  🛡️ 2 Avant · 3 Arrière
                </button>
                <button
                  type="button"
                  className={`subtab-btn ${formation === '3-2' ? 'active' : ''}`}
                  onClick={() => setFormation('3-2')}
                >
                  ⚔️ 3 Avant · 2 Arrière
                </button>
              </div>

              <div className="panel-meta" style={{ marginBottom: 6 }}>
                Tes 5 titulaires ({chosenIds.length}/5 — touche pour retirer) :
              </div>
              <div className="prep-chosen-row">
                {chosenSlots.map((slot) => {
                  const c = cardsById[slot.cardId];
                  if (!c) return null;
                  return (
                    <button
                      key={slot.cardId}
                      type="button"
                      className={`defense-pill ${slot.row}`}
                      onClick={() => toggleDeckCard(slot.cardId)}
                    >
                      <span>{c.name.split(' ')[0]}</span>
                      <small>{slot.row === 'front' ? 'AVANT' : 'ARRIÈRE'}</small>
                    </button>
                  );
                })}
              </div>

              <div className="panel-meta" style={{ margin: '10px 0 6px' }}>
                Choisis dans ton deck (tap = choisir · appui long = voir) :
              </div>
              <div className="deck-slots-strip">
                {deck.map((cardId) => {
                  const c = cardsById[cardId];
                  if (!c) return null;
                  const picked = chosenIds.includes(cardId);
                  return (
                    <div
                      key={cardId}
                      className={`deck-mini-slot filled ${picked ? 'picked' : ''}`}
                      {...bindDeckHold(c)}
                    >
                      <img src={getCardImageUrl(c.thumbPath)} alt={c.name} draggable={false} />
                    </div>
                  );
                })}
              </div>
            </div>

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
                  : `Choisis encore ${5 - chosenIds.length} carte(s)`}
            </button>
          </div>
        </div>
      )}

      <CardHoldPreview card={previewCard} skillsById={skillsById} />
    </div>
  );
};

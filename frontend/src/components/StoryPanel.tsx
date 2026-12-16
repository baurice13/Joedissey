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
  onGoDeckBuilder: () => void;
  onLaunchBattle: (stage: StoryStageDef, playerSlots: FormationSlot[]) => Promise<void>;
}

export const StoryPanel: React.FC<StoryPanelProps> = ({
  story,
  cardsById,
  skillsById,
  deck,
  clearedStages,
  pveLevel,
  pveXp,
  dailyRuns,
  dailyLimit,
  busy,
  onGoDeckBuilder,
  onLaunchBattle,
}) => {
  const [selectedStage, setSelectedStage] = useState<StoryStageDef | null>(null);
  const [formation, setFormation] = useState<'2-3' | '3-2'>('2-3');
  const [chosenIds, setChosenIds] = useState<string[]>([]);
  const [prepError, setPrepError] = useState<string | null>(null);
  const [previewCard, setPreviewCard] = useState<CardData | null>(null);

  const clearedSet = useMemo(() => new Set(clearedStages), [clearedStages]);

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

  const xpInLevel = pveXp % 100;
  const pveBonusPct = Math.max(0, pveLevel - 1) * 3;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Statut Niveau PvE & Limite quotidienne */}
      <section className="panel">
        <div className="panel-header">
          <h3 className="panel-title">🎺 Niveau Fanfaron : Niv. {pveLevel}</h3>
          <span className="panel-meta">
            Combats du jour : {dailyRuns} / {dailyLimit}
          </span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${xpInLevel}%` }} />
        </div>
        <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 6 }}>
          {xpInLevel}/100 XP · Bonus PvE uniquement : <strong>+{pveBonusPct} % PV & ATQ</strong>
        </div>
      </section>

      {deck.length !== 10 && (
        <section className="panel welcome-panel">
          <h3 className="panel-title" style={{ marginBottom: 6 }}>
            Assemble d’abord ton Deck de 10 cartes
          </h3>
          <p style={{ margin: '0 0 10px', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            Tu pourras ensuite choisir tes 5 titulaires avant chaque combat !
          </p>
          <button type="button" className="btn btn-primary" onClick={onGoDeckBuilder}>
            📚 Aller au Deckbuilder
          </button>
        </section>
      )}

      {/* Liste des 3 chapitres */}
      {story.chapters.map((chapter) => (
        <section key={chapter.id} className="panel">
          <div className="panel-header">
            <div>
              <h3 className="panel-title">
                Chapitre {chapter.number} — {chapter.title}
              </h3>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                {chapter.subtitle}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {chapter.stages.map((stage) => {
              const cleared = clearedSet.has(stage.id);
              return (
                <button
                  key={stage.id}
                  type="button"
                  className={`story-stage-btn ${cleared ? 'cleared' : ''}`}
                  disabled={deck.length !== 10 || busy}
                  onClick={() => openStagePrep(stage)}
                >
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                      {cleared ? '✅ ' : '⚔️ '}
                      {stage.number} · {stage.title}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', marginTop: 2 }}>
                      {cleared
                        ? 'Déjà validé (rejouable pour l’XP PvE)'
                        : `1re victoire : +${stage.firstClearBoosters} booster(s)${
                            stage.exclusiveCardId ? ' + 👑 Carte Exclusive !' : ''
                          }`}
                    </div>
                  </div>
                  <span className="chip">{cleared ? 'Rejouer' : 'Jouer'}</span>
                </button>
              );
            })}
          </div>
        </section>
      ))}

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
                className="chip"
                disabled={busy}
                onClick={() => setSelectedStage(null)}
              >
                ✕
              </button>
            </div>

            {/* Dialogue court */}
            <div className="story-dialogue">
              <div className="story-speaker">💬 {selectedStage.speaker}</div>
              <div className="story-quote">« {selectedStage.dialogue} »</div>
            </div>

            {/* Aperçu équipe adverse */}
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
                      {c && <img src={getCardImageUrl(c.thumbPath)} alt={c.name} draggable={false} />}
                      <span>{slot.row === 'front' ? 'AV' : 'AR'}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Choix rapide des 5 titulaires + formation 2-3 ou 3-2 */}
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
                Tes 5 titulaires ({chosenIds.length}/5 — touche une carte pour la retirer) :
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

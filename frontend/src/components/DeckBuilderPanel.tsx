import React, { useEffect, useMemo, useState } from 'react';
import type { CardData, FormationSlot, SkillDefinition } from '../../../shared/types';
import { getCardImageUrl } from '../api/serverless';
import { CardHoldPreview, useCardHold } from './CardHoldPreview';

interface DeckBuilderPanelProps {
  allCards: CardData[];
  skillsById: Record<string, SkillDefinition>;
  collection: Record<string, number>;
  savedDeck: string[];
  savedDefense: FormationSlot[];
  busy: boolean;
  onSave: (cardIds: string[], defenseTeam: FormationSlot[]) => Promise<void>;
}

export const DeckBuilderPanel: React.FC<DeckBuilderPanelProps> = ({
  allCards,
  skillsById,
  collection,
  savedDeck,
  savedDefense,
  busy,
  onSave,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(savedDeck);
  const [defenseFormation, setDefenseFormation] = useState<'2-3' | '3-2'>(() =>
    savedDefense.filter((s) => s.row === 'front').length === 3 ? '3-2' : '2-3',
  );
  const [feedback, setFeedback] = useState<string | null>(null);
  const [previewCard, setPreviewCard] = useState<CardData | null>(null);

  useEffect(() => {
    setSelectedIds(savedDeck);
  }, [savedDeck]);

  useEffect(() => {
    if (savedDefense.length === 5) {
      setDefenseFormation(
        savedDefense.filter((s) => s.row === 'front').length === 3 ? '3-2' : '2-3',
      );
    }
  }, [savedDefense]);

  const defenseSlots: FormationSlot[] = useMemo(() => {
    const frontSize = defenseFormation === '3-2' ? 3 : 2;
    return selectedIds.slice(0, 5).map((cardId, idx) => ({
      cardId,
      row: idx < frontSize ? 'front' : 'back',
    }));
  }, [selectedIds, defenseFormation]);

  const cardsById = useMemo(
    () => Object.fromEntries(allCards.map((c) => [c.id, c])),
    [allCards],
  );

  const ownedCards = useMemo(
    () => allCards.filter((c) => (collection[c.id] || 0) > 0),
    [allCards, collection],
  );

  const selectedBaseIds = useMemo(() => {
    const s = new Set<string>();
    for (const id of selectedIds) {
      const c = cardsById[id];
      if (c) s.add(c.baseCardId);
    }
    return s;
  }, [selectedIds, cardsById]);

  const toggleCard = (card: CardData) => {
    setFeedback(null);
    if (selectedIds.includes(card.id)) {
      setSelectedIds(selectedIds.filter((id) => id !== card.id));
      return;
    }
    if (selectedIds.length >= 10) {
      setFeedback('Ton deck contient déjà 10 cartes. Retire-en une pour la remplacer.');
      return;
    }
    if (selectedBaseIds.has(card.baseCardId)) {
      setFeedback(
        `Tu as déjà une version de ${card.name} dans ce deck (1 exemplaire unique max).`,
      );
      return;
    }
    setSelectedIds([...selectedIds, card.id]);
  };

  const handleAutoFill = () => {
    setFeedback(null);
    const next: string[] = [...selectedIds];
    const usedBase = new Set(next.map((id) => cardsById[id]?.baseCardId).filter(Boolean));
    for (const c of ownedCards) {
      if (next.length >= 10) break;
      if (usedBase.has(c.baseCardId)) continue;
      next.push(c.id);
      usedBase.add(c.baseCardId);
    }
    setSelectedIds(next);
  };

  const handleSave = async () => {
    setFeedback(null);
    await onSave(selectedIds, defenseSlots);
    setFeedback('Deck de 10 cartes & défense enregistrés !');
  };

  const bindCardHold = useCardHold<CardData>(
    (card) => toggleCard(card),
    (card) => setPreviewCard(card),
    () => setPreviewCard(null),
  );

  const uniqueOwnedBaseCount = new Set(ownedCards.map((c) => c.baseCardId)).size;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <section className="panel">
        <div className="panel-header">
          <h3 className="panel-title">Mon Deck ({selectedIds.length} / 10)</h3>
          <button
            type="button"
            className="chip"
            onClick={handleAutoFill}
            disabled={uniqueOwnedBaseCount < 10}
          >
            ⚡ Auto-remplir
          </button>
        </div>

        {uniqueOwnedBaseCount < 10 ? (
          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            Ouvre ton <strong>Pack de Bienvenue</strong> ou des boosters dans la{' '}
            <strong>Chambre</strong> pour avoir au moins 10 cartes uniques ({uniqueOwnedBaseCount}
            /10).
          </p>
        ) : (
          <>
            <div className="deck-slots-strip">
              {Array.from({ length: 10 }, (_, idx) => {
                const cardId = selectedIds[idx];
                const card = cardId ? cardsById[cardId] : null;
                return (
                  <div
                    key={idx}
                    className={`deck-mini-slot ${card ? 'filled' : ''}`}
                    onClick={() => card && toggleCard(card)}
                    title={card ? `Retirer ${card.name}` : 'Emplacement vide'}
                  >
                    {card ? (
                      <img src={getCardImageUrl(card.thumbPath)} alt={card.name} />
                    ) : (
                      <span>{idx + 1}</span>
                    )}
                  </div>
                );
              })}
            </div>

            {defenseSlots.length === 5 && (
              <div style={{ marginTop: 12 }}>
                <div className="panel-meta" style={{ marginBottom: 6 }}>
                  🛡️ Formation de ton équipe de défense (5 premières cartes du deck) :
                </div>
                <div className="subtabs">
                  <button
                    type="button"
                    className={`subtab-btn ${defenseFormation === '2-3' ? 'active' : ''}`}
                    onClick={() => setDefenseFormation('2-3')}
                  >
                    🛡️ 2 Avant · 3 Arrière
                  </button>
                  <button
                    type="button"
                    className={`subtab-btn ${defenseFormation === '3-2' ? 'active' : ''}`}
                    onClick={() => setDefenseFormation('3-2')}
                  >
                    ⚔️ 3 Avant · 2 Arrière
                  </button>
                </div>
              </div>
            )}

            {feedback && (
              <p
                style={{
                  margin: '10px 0 0',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: feedback.includes('enregistrés') ? 'var(--joe-green)' : 'var(--joe-red)',
                }}
              >
                {feedback}
              </p>
            )}

            <button
              type="button"
              className="btn btn-primary"
              style={{ marginTop: 12 }}
              disabled={busy || selectedIds.length !== 10}
              onClick={() => void handleSave()}
            >
              {busy
                ? 'Sauvegarde…'
                : selectedIds.length === 10
                  ? '💾 Enregistrer mon Deck (10 cartes)'
                  : `Sélectionne encore ${10 - selectedIds.length} carte(s)`}
            </button>
          </>
        )}
      </section>

      <section className="panel">
        <div className="panel-header">
          <h3 className="panel-title">Cartes disponibles ({ownedCards.length})</h3>
          <span className="panel-meta">Tap = choisir · Appui long = voir</span>
        </div>
        <div className="cards-grid">
          {ownedCards.map((card) => {
            const isSelected = selectedIds.includes(card.id);
            const blockedAlt = !isSelected && selectedBaseIds.has(card.baseCardId);
            return (
              <div
                key={card.id}
                className={`deck-pick-card ${isSelected ? 'selected' : ''} ${
                  blockedAlt ? 'blocked' : ''
                }`}
                {...bindCardHold(card)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') toggleCard(card);
                }}
              >
                <img
                  src={getCardImageUrl(card.thumbPath)}
                  alt={card.name}
                  loading="lazy"
                  draggable={false}
                />
                {isSelected && <span className="pick-check">✓</span>}
                <div className="stats-overlay">
                  <span className="stat-badge hp">{card.hp}</span>
                  <span className="stat-badge atk">{card.atk}</span>
                  <span className="stat-badge spd">{card.spd}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <CardHoldPreview card={previewCard} skillsById={skillsById} />
    </div>
  );
};

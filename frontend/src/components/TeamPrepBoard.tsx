import React, { useEffect, useState } from 'react';
import type { CardData, FormationSlot } from '../../../shared/types';
import { getCardImageUrl } from '../api/serverless';
import { useCardHold } from './CardHoldPreview';

const LAST_LINEUP_KEY = 'joedissey_last_lineup_v1';

export interface SavedLineup {
  formation: '2-3' | '3-2';
  cardIds: (string | null)[]; // exactement 5 emplacements
}

/**
 * Charge la dernière équipe 5v5 utilisée depuis localStorage,
 * en ne gardant que les cartes toujours présentes dans le deck actuel.
 */
export function loadLastLineup(deck: string[]): SavedLineup {
  const deckSet = new Set(deck);
  try {
    const raw = window.localStorage.getItem(LAST_LINEUP_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedLineup>;
      const formation: '2-3' | '3-2' = parsed.formation === '3-2' ? '3-2' : '2-3';
      if (Array.isArray(parsed.cardIds)) {
        const cleaned = parsed.cardIds
          .slice(0, 5)
          .map((id) => (typeof id === 'string' && deckSet.has(id) ? id : null));
        while (cleaned.length < 5) cleaned.push(null);
        // Compléter les trous éventuels avec le deck si le deck a changé
        const used = new Set(cleaned.filter(Boolean) as string[]);
        for (let i = 0; i < 5; i += 1) {
          if (!cleaned[i]) {
            const fallback = deck.find((cid) => !used.has(cid));
            if (fallback) {
              cleaned[i] = fallback;
              used.add(fallback);
            }
          }
        }
        return { formation, cardIds: cleaned };
      }
    }
  } catch {
    // localStorage indisponible
  }
  const initial: (string | null)[] = deck.slice(0, 5);
  while (initial.length < 5) initial.push(null);
  return { formation: '2-3', cardIds: initial };
}

export function saveLastLineup(formation: '2-3' | '3-2', cardIds: (string | null)[]) {
  try {
    window.localStorage.setItem(
      LAST_LINEUP_KEY,
      JSON.stringify({ formation, cardIds: cardIds.slice(0, 5) }),
    );
  } catch {
    // ignorer
  }
}

export function buildFormationSlots(
  formation: '2-3' | '3-2',
  slotCardIds: (string | null)[],
): FormationSlot[] {
  const frontSize = formation === '3-2' ? 3 : 2;
  const result: FormationSlot[] = [];
  for (let i = 0; i < 5; i += 1) {
    const cid = slotCardIds[i];
    if (cid) {
      result.push({
        cardId: cid,
        row: i < frontSize ? 'front' : 'back',
      });
    }
  }
  return result;
}

interface TeamPrepBoardProps {
  deck: string[];
  cardsById: Record<string, CardData>;
  formation: '2-3' | '3-2';
  slotCardIds: (string | null)[]; // longueur 5 : indices 0..frontSize-1 = Avant, reste = Arrière
  onChangeFormation: (f: '2-3' | '3-2') => void;
  onChangeSlots: (next: (string | null)[]) => void;
  onPreviewCard: (card: CardData | null) => void;
}

export const TeamPrepBoard: React.FC<TeamPrepBoardProps> = ({
  deck,
  cardsById,
  formation,
  slotCardIds,
  onChangeFormation,
  onChangeSlots,
  onPreviewCard,
}) => {
  const [selectedSlotIdx, setSelectedSlotIdx] = useState<number | null>(null);
  const frontSize = formation === '3-2' ? 3 : 2;
  const filledCount = slotCardIds.filter(Boolean).length;

  // Mémoriser automatiquement dès que 5 cartes sont placées
  useEffect(() => {
    if (filledCount === 5) {
      saveLastLineup(formation, slotCardIds);
    }
  }, [formation, slotCardIds, filledCount]);

  const handleSlotTap = (idx: number) => {
    if (selectedSlotIdx === null) {
      setSelectedSlotIdx(idx);
      return;
    }
    if (selectedSlotIdx === idx) {
      setSelectedSlotIdx(null);
      return;
    }
    // Échanger les deux emplacements (y compris entre Avant et Arrière !)
    const next = [...slotCardIds];
    const tmp = next[selectedSlotIdx];
    next[selectedSlotIdx] = next[idx];
    next[idx] = tmp;
    onChangeSlots(next);
    setSelectedSlotIdx(null);
  };

  const handleRemoveSlot = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = [...slotCardIds];
    next[idx] = null;
    onChangeSlots(next);
    if (selectedSlotIdx === idx) setSelectedSlotIdx(null);
  };

  const handleDeckCardTap = (cardId: string) => {
    const existingIdx = slotCardIds.indexOf(cardId);
    if (existingIdx !== -1) {
      // Si un emplacement est sélectionné, échanger avec lui ; sinon retirer la carte
      if (selectedSlotIdx !== null && selectedSlotIdx !== existingIdx) {
        const next = [...slotCardIds];
        const tmp = next[selectedSlotIdx];
        next[selectedSlotIdx] = next[existingIdx];
        next[existingIdx] = tmp;
        onChangeSlots(next);
        setSelectedSlotIdx(null);
        return;
      }
      const next = [...slotCardIds];
      next[existingIdx] = null;
      onChangeSlots(next);
      return;
    }

    // Placer dans l'emplacement sélectionné ou dans le 1er emplacement vide
    const targetIdx =
      selectedSlotIdx !== null ? selectedSlotIdx : slotCardIds.findIndex((id) => id === null);
    if (targetIdx === -1) return;

    const next = [...slotCardIds];
    next[targetIdx] = cardId;
    onChangeSlots(next);
    setSelectedSlotIdx(null);
  };

  const bindSlotHold = useCardHold<{ idx: number; card: CardData | null }>(
    ({ idx }) => handleSlotTap(idx),
    ({ card }) => card && onPreviewCard(card),
    () => onPreviewCard(null),
  );

  const bindDeckHold = useCardHold<CardData>(
    (card) => handleDeckCardTap(card.id),
    (card) => onPreviewCard(card),
    () => onPreviewCard(null),
  );

  const renderSlot = (idx: number, row: 'front' | 'back') => {
    const cardId = slotCardIds[idx] || null;
    const card = cardId ? cardsById[cardId] || null : null;
    const isSelected = selectedSlotIdx === idx;
    const isSwapTarget = selectedSlotIdx !== null && selectedSlotIdx !== idx;

    return (
      <div
        key={idx}
        className={`prep-board-slot ${row} ${card ? 'filled' : 'empty'} ${
          isSelected ? 'selected' : ''
        } ${isSwapTarget ? 'swap-target' : ''}`}
        {...bindSlotHold({ idx, card })}
        role="button"
        tabIndex={0}
      >
        {card ? (
          <>
            <img src={getCardImageUrl(card.thumbPath)} alt={card.name} draggable={false} />
            <span className={`prep-slot-row-badge ${row}`}>
              {row === 'front' ? 'AV' : 'AR'}
            </span>
            <button
              type="button"
              className="prep-slot-remove"
              aria-label={`Retirer ${card.name}`}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => handleRemoveSlot(idx, e)}
            >
              ×
            </button>
          </>
        ) : (
          <div className="prep-slot-empty-label">
            <span>+</span>
            <small>{row === 'front' ? 'AV' : 'AR'}</small>
          </div>
        )}
      </div>
    );
  };

  const frontIndices = Array.from({ length: frontSize }, (_, i) => i);
  const backIndices = Array.from({ length: 5 - frontSize }, (_, i) => frontSize + i);

  return (
    <div className="team-prep-wrapper">
      <div className="subtabs" style={{ marginBottom: 8 }}>
        <button
          type="button"
          className={`subtab-btn ${formation === '2-3' ? 'active' : ''}`}
          onClick={() => {
            onChangeFormation('2-3');
            setSelectedSlotIdx(null);
          }}
        >
          🛡️ 2 Avant · 3 Arrière
        </button>
        <button
          type="button"
          className={`subtab-btn ${formation === '3-2' ? 'active' : ''}`}
          onClick={() => {
            onChangeFormation('3-2');
            setSelectedSlotIdx(null);
          }}
        >
          ⚔️ 3 Avant · 2 Arrière
        </button>
      </div>

      {/* Mini-plateau visuel 5v5 (Avant en haut, Arrière en bas) */}
      <div className="prep-board">
        <div className="prep-board-hint">
          {selectedSlotIdx !== null
            ? '🔄 Touche un autre slot pour échanger, ou une carte du deck'
            : `Ton équipe (${filledCount}/5) · Touche 2 slots pour échanger`}
        </div>
        <div className="prep-board-row">
          <span className="prep-row-tag front">AVANT</span>
          <div className="prep-row-slots">
            {frontIndices.map((idx) => renderSlot(idx, 'front'))}
          </div>
        </div>
        <div className="prep-board-row">
          <span className="prep-row-tag back">ARRIÈRE</span>
          <div className="prep-row-slots">
            {backIndices.map((idx) => renderSlot(idx, 'back'))}
          </div>
        </div>
      </div>

      {/* Deck de 10 cartes */}
      <div className="panel-meta" style={{ margin: '10px 0 6px' }}>
        Ton deck (tap = placer/retirer · appui long = voir) :
      </div>
      <div className="deck-slots-strip">
        {deck.map((cid) => {
          const c = cardsById[cid];
          if (!c) return null;
          const slotIdx = slotCardIds.indexOf(cid);
          const picked = slotIdx !== -1;
          const rowTag = picked ? (slotIdx < frontSize ? 'AV' : 'AR') : null;
          return (
            <div
              key={cid}
              className={`deck-mini-slot filled ${picked ? 'picked' : ''}`}
              {...bindDeckHold(c)}
            >
              <img src={getCardImageUrl(c.thumbPath)} alt={c.name} draggable={false} />
              {rowTag && <span className={`deck-mini-role ${slotIdx < frontSize ? 'front' : 'back'}`}>{rowTag}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

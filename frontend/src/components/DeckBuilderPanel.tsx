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

type SortKey = 'number' | 'rarity' | 'hp' | 'atk' | 'spd';
type RarityFilter = 'all' | CardData['rarity'];

const RARITY_WEIGHT: Record<CardData['rarity'], number> = {
  common: 1,
  uncommon: 2,
  rare: 3,
  ultra_rare: 4,
  secret: 5,
};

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
  const [swapSlotIdx, setSwapSlotIdx] = useState<number | null>(null);
  const [rarityFilter, setRarityFilter] = useState<RarityFilter>('all');
  const [sortBy, setSortBy] = useState<SortKey>('number');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [previewCard, setPreviewCard] = useState<CardData | null>(null);

  useEffect(() => {
    setSelectedIds(savedDeck);
    setSwapSlotIdx(null);
  }, [savedDeck]);

  useEffect(() => {
    if (savedDefense.length === 5) {
      setDefenseFormation(
        savedDefense.filter((s) => s.row === 'front').length === 3 ? '3-2' : '2-3',
      );
    }
  }, [savedDefense]);

  const frontSize = defenseFormation === '3-2' ? 3 : 2;

  const defenseSlots: FormationSlot[] = useMemo(() => {
    return selectedIds.slice(0, 5).map((cardId, idx) => ({
      cardId,
      row: idx < frontSize ? 'front' : 'back',
    }));
  }, [selectedIds, frontSize]);

  const cardsById = useMemo(
    () => Object.fromEntries(allCards.map((c) => [c.id, c])),
    [allCards],
  );

  const ownedCards = useMemo(
    () => allCards.filter((c) => (collection[c.id] || 0) > 0),
    [allCards, collection],
  );

  const filteredAndSortedOwned = useMemo(() => {
    const base =
      rarityFilter === 'all'
        ? ownedCards
        : ownedCards.filter((c) => c.rarity === rarityFilter);

    return [...base].sort((a, b) => {
      if (sortBy === 'hp') return b.hp - a.hp || b.atk - a.atk;
      if (sortBy === 'atk') return b.atk - a.atk || b.spd - a.spd;
      if (sortBy === 'spd') return b.spd - a.spd || b.atk - a.atk;
      if (sortBy === 'rarity') {
        return (
          (RARITY_WEIGHT[b.rarity] || 0) - (RARITY_WEIGHT[a.rarity] || 0) ||
          String(a.number).localeCompare(String(b.number), undefined, { numeric: true })
        );
      }
      return String(a.number).localeCompare(String(b.number), undefined, { numeric: true });
    });
  }, [ownedCards, rarityFilter, sortBy]);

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
    const existingIdx = selectedIds.indexOf(card.id);
    if (existingIdx !== -1) {
      setSelectedIds(selectedIds.filter((id) => id !== card.id));
      setSwapSlotIdx(null);
      return;
    }
    if (selectedBaseIds.has(card.baseCardId)) {
      setFeedback(
        `Tu as déjà une version de ${card.name} dans ce deck (1 exemplaire unique max).`,
      );
      return;
    }
    if (swapSlotIdx !== null && swapSlotIdx < selectedIds.length) {
      // Remplacer le slot sélectionné directement
      const next = [...selectedIds];
      next[swapSlotIdx] = card.id;
      setSelectedIds(next);
      setSwapSlotIdx(null);
      return;
    }
    if (selectedIds.length >= 10) {
      setFeedback('Ton deck contient déjà 10 cartes. Retire-en une ou sélectionne un slot à remplacer.');
      return;
    }
    setSelectedIds([...selectedIds, card.id]);
  };

  const handleSlotTap = (idx: number) => {
    setFeedback(null);
    if (idx >= selectedIds.length) {
      setSwapSlotIdx(null);
      return;
    }
    if (swapSlotIdx === null) {
      setSwapSlotIdx(idx);
      return;
    }
    if (swapSlotIdx === idx) {
      setSwapSlotIdx(null);
      return;
    }
    // Échanger la position des 2 cartes dans le deck (pratique pour la Défense !)
    const next = [...selectedIds];
    const tmp = next[swapSlotIdx];
    next[swapSlotIdx] = next[idx];
    next[idx] = tmp;
    setSelectedIds(next);
    setSwapSlotIdx(null);
  };

  const handleRemoveSlot = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setFeedback(null);
    setSelectedIds(selectedIds.filter((_, i) => i !== idx));
    setSwapSlotIdx(null);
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
    setSwapSlotIdx(null);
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

  const bindSlotHold = useCardHold<{ idx: number; card: CardData | null }>(
    ({ idx }) => handleSlotTap(idx),
    ({ card }) => card && setPreviewCard(card),
    () => setPreviewCard(null),
  );

  const uniqueOwnedBaseCount = new Set(ownedCards.map((c) => c.baseCardId)).size;

  const renderDeckSlot = (idx: number) => {
    const cardId = selectedIds[idx];
    const card = cardId ? cardsById[cardId] : null;
    const isDefense = idx < 5;
    const defRole = isDefense ? (idx < frontSize ? 'front' : 'back') : null;
    const isSelected = swapSlotIdx === idx;
    const isSwapTarget = swapSlotIdx !== null && swapSlotIdx !== idx && Boolean(card);

    return (
      <div
        key={idx}
        className={`deck-mini-slot ${card ? 'filled' : ''} ${isSelected ? 'swap-selected' : ''} ${
          isSwapTarget ? 'swap-target' : ''
        }`}
        {...bindSlotHold({ idx, card })}
        title={card ? `${card.name} — tap pour déplacer` : 'Emplacement vide'}
      >
        {card ? (
          <>
            <img src={getCardImageUrl(card.thumbPath)} alt={card.name} draggable={false} />
            {defRole && (
              <span className={`deck-mini-role ${defRole}`}>
                {defRole === 'front' ? 'AV' : 'AR'}
              </span>
            )}
            <button
              type="button"
              className="deck-slot-remove"
              aria-label={`Retirer ${card.name}`}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => handleRemoveSlot(idx, e)}
            >
              ×
            </button>
          </>
        ) : (
          <span>{idx + 1}</span>
        )}
      </div>
    );
  };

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
            <div className="deck-reorder-hint">
              {swapSlotIdx !== null
                ? '🔄 Touche un autre slot pour échanger sa place, ou une carte en bas pour remplacer'
                : '🛡️ Les 5 premières cartes forment ta défense · Touche 2 slots pour réordonner'}
            </div>

            <div className="deck-section-label">🛡️ Équipe de défense (slots 1–5)</div>
            <div className="deck-slots-strip">
              {[0, 1, 2, 3, 4].map(renderDeckSlot)}
            </div>

            <div className="deck-section-label" style={{ marginTop: 8 }}>
              🃏 Réserve Draft (slots 6–10)
            </div>
            <div className="deck-slots-strip">
              {[5, 6, 7, 8, 9].map(renderDeckSlot)}
            </div>

            {defenseSlots.length === 5 && (
              <div style={{ marginTop: 10 }}>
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
          <h3 className="panel-title">
            Cartes disponibles ({filteredAndSortedOwned.length}/{ownedCards.length})
          </h3>
          <span className="panel-meta">Tap = choisir · Maintenir = voir</span>
        </div>

        {/* Filtres rareté + Tri stats */}
        <div className="deck-filter-bar">
          <div className="filter-row" style={{ marginBottom: 0 }}>
            {(
              [
                ['all', 'Toutes'],
                ['common', '●'],
                ['uncommon', '◆'],
                ['rare', '★'],
                ['ultra_rare', '✦'],
                ['secret', '👑'],
              ] as [RarityFilter, string][]
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                className={`chip ${rarityFilter === val ? 'active' : ''}`}
                onClick={() => setRarityFilter(val)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="filter-row" style={{ marginBottom: 0 }}>
            <span className="deck-sort-label">Tri :</span>
            {(
              [
                ['number', 'N°'],
                ['rarity', 'Rareté'],
                ['hp', 'PV'],
                ['atk', 'ATQ'],
                ['spd', 'VIT'],
              ] as [SortKey, string][]
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                className={`chip ${sortBy === val ? 'active' : ''}`}
                onClick={() => setSortBy(val)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="cards-grid">
          {filteredAndSortedOwned.map((card) => {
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

      <CardHoldPreview
        card={previewCard}
        skillsById={skillsById}
        onClose={() => setPreviewCard(null)}
      />
    </div>
  );
};

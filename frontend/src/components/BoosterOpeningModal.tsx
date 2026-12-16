import React, { useRef, useState } from 'react';
import type { CardData, DrawnCardResult } from '../../../shared/types';
import { getCardImageUrl } from '../api/serverless';

interface BoosterOpeningModalProps {
  title: string;
  drawn: DrawnCardResult[];
  cardsById: Record<string, CardData>;
  onClose: () => void;
}

type OpeningPhase = 'sealed' | 'ripping' | 'stack' | 'summary';

const RARITY_LABELS: Record<string, string> = {
  common: '● Commune',
  uncommon: '◆ Peu commune',
  rare: '★ Rare',
  ultra_rare: '★★ Ultra Rare',
  secret: '👑 Secrète',
};

function isHighRarity(rarity: string): boolean {
  return rarity === 'rare' || rarity === 'ultra_rare' || rarity === 'secret';
}

export const BoosterOpeningModal: React.FC<BoosterOpeningModalProps> = ({
  title,
  drawn,
  cardsById,
  onClose,
}) => {
  const [phase, setPhase] = useState<OpeningPhase>('sealed');
  const [ripProgress, setRipProgress] = useState(0); // 0 → 100
  const [currentIdx, setCurrentIdx] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [exitingDir, setExitingDir] = useState<'left' | 'right' | null>(null);

  const ripTrackRef = useRef<HTMLDivElement | null>(null);
  const rippingRef = useRef(false);
  const cardDragStartX = useRef<number | null>(null);

  const triggerOpenPack = () => {
    if (phase !== 'sealed') return;
    setRipProgress(100);
    setPhase('ripping');
    window.setTimeout(() => {
      setPhase('stack');
    }, 420);
  };

  // --- Interaction déchirure du sachet (glisser de gauche à droite) ---
  const updateRipFromClientX = (clientX: number) => {
    const rect = ripTrackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    setRipProgress(pct);
    if (pct >= 68) {
      rippingRef.current = false;
      triggerOpenPack();
    }
  };

  const handleRipPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    rippingRef.current = true;
    updateRipFromClientX(e.clientX);
  };

  const handleRipPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!rippingRef.current) return;
    updateRipFromClientX(e.clientX);
  };

  const handleRipPointerUp = () => {
    if (!rippingRef.current) return;
    rippingRef.current = false;
    if (ripProgress >= 50) {
      triggerOpenPack();
    } else {
      setRipProgress(0);
    }
  };

  // --- Interaction pile de cartes (swipe ou tap pour passer à la suivante) ---
  const advanceCard = (dir: 'left' | 'right' = 'left') => {
    if (exitingDir !== null) return;
    setExitingDir(dir);
    window.setTimeout(() => {
      setExitingDir(null);
      setDragX(0);
      if (currentIdx + 1 >= drawn.length) {
        setPhase('summary');
      } else {
        setCurrentIdx((i) => i + 1);
      }
    }, 220);
  };

  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (exitingDir !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    cardDragStartX.current = e.clientX;
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (cardDragStartX.current === null || exitingDir !== null) return;
    setDragX(e.clientX - cardDragStartX.current);
  };

  const handleCardPointerUp = () => {
    if (cardDragStartX.current === null) return;
    const delta = dragX;
    cardDragStartX.current = null;

    if (Math.abs(delta) > 55) {
      advanceCard(delta < 0 ? 'left' : 'right');
    } else if (Math.abs(delta) < 12) {
      // Tap simple → carte suivante
      advanceCard('left');
    } else {
      setDragX(0);
    }
  };

  const currentItem = drawn[currentIdx];
  const currentCard = currentItem ? cardsById[currentItem.cardId] : null;
  const newCount = drawn.filter((d) => d.isNew).length;

  return (
    <div className="tcg-overlay" onClick={phase === 'summary' ? onClose : undefined}>
      <div className="tcg-stage" onClick={(e) => e.stopPropagation()}>
        {/* ÉTAPE 1 : SACHET SCELLÉ À DÉCHIRER */}
        {(phase === 'sealed' || phase === 'ripping') && (
          <div className="tcg-sealed-wrap">
            <div className="tcg-kicker">{title}</div>

            <div className={`tcg-pack ${phase === 'ripping' ? 'ripping' : ''}`}>
              {/* Bande supérieure détachable */}
              <div className="tcg-pack-top">
                <div className="tcg-crimp" />
                <div className="tcg-pack-top-label">LA BAND’À JOE · SET 1</div>
              </div>

              {/* Zone interactive de déchirure */}
              <div
                ref={ripTrackRef}
                className="tcg-rip-zone"
                onPointerDown={handleRipPointerDown}
                onPointerMove={handleRipPointerMove}
                onPointerUp={handleRipPointerUp}
                onPointerCancel={handleRipPointerUp}
                onClick={triggerOpenPack}
                role="slider"
                aria-label="Glisse pour déchirer le booster"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(ripProgress)}
                tabIndex={0}
              >
                <div className="tcg-rip-line" />
                <div className="tcg-rip-cut" style={{ width: `${ripProgress}%` }} />
                <div
                  className="tcg-rip-handle"
                  style={{ left: `calc(${Math.min(92, Math.max(4, ripProgress))}% - 14px)` }}
                >
                  ✂️
                </div>
              </div>

              {/* Corps du sachet booster */}
              <div className="tcg-pack-body" onClick={triggerOpenPack}>
                <div className="tcg-pack-emblem">🎺</div>
                <div className="tcg-pack-name">JOEDISSEY</div>
                <div className="tcg-pack-sub">Édition Fanfare · BAJ-2026</div>
                <div className="tcg-pack-count">{drawn.length} CARTES</div>
              </div>
              <div className="tcg-crimp bottom" />
            </div>

            <p className="tcg-hint">
              👉 <strong>Glisse sur la ligne</strong> (ou touche le sachet) pour le déchirer !
            </p>
          </div>
        )}

        {/* ÉTAPE 2 : PILE DE CARTES 1 PAR 1 (STYLE POKÉMON TCG POCKET) */}
        {phase === 'stack' && currentItem && currentCard && (
          <div className="tcg-stack-wrap">
            <div className="tcg-stack-top">
              <span className="tcg-counter">
                Carte {currentIdx + 1} / {drawn.length}
              </span>
              <button
                type="button"
                className="tcg-skip-btn"
                onClick={() => setPhase('summary')}
              >
                Passer →
              </button>
            </div>

            <div className="tcg-deck-area">
              {/* Cartes suivantes empilées dessous pour l'effet de profondeur */}
              {drawn.slice(currentIdx + 1, currentIdx + 4).map((nextItem, offset) => {
                const depth = offset + 1;
                const nextCard = cardsById[nextItem.cardId];
                const teaseGlow = isHighRarity(nextItem.rarity);
                return (
                  <div
                    key={`${nextItem.cardId}-${currentIdx + depth}`}
                    className={`tcg-card-under ${teaseGlow ? 'tease-rare' : ''}`}
                    style={{
                      transform: `translateY(${depth * 7}px) scale(${1 - depth * 0.035})`,
                      zIndex: 10 - depth,
                    }}
                  >
                    {nextCard && <img src={getCardImageUrl(nextCard.fullPath)} alt="" />}
                  </div>
                );
              })}

              {/* Carte active du dessus */}
              <div
                key={`${currentItem.cardId}-${currentIdx}`}
                className={`tcg-card-active ${isHighRarity(currentItem.rarity) ? 'shiny' : ''} ${
                  currentItem.rarity === 'ultra_rare' || currentItem.rarity === 'secret'
                    ? 'ultra-glow'
                    : ''
                } ${exitingDir === 'left' ? 'exit-left' : ''} ${
                  exitingDir === 'right' ? 'exit-right' : ''
                }`}
                style={
                  exitingDir === null
                    ? {
                        transform: `translateX(${dragX}px) rotate(${dragX * 0.045}deg)`,
                      }
                    : undefined
                }
                onPointerDown={handleCardPointerDown}
                onPointerMove={handleCardPointerMove}
                onPointerUp={handleCardPointerUp}
                onPointerCancel={handleCardPointerUp}
              >
                <img
                  src={getCardImageUrl(currentCard.fullPath)}
                  alt={currentCard.name}
                  draggable={false}
                />
                {currentItem.isNew ? (
                  <span className="tcg-new-tag">✨ NOUVEAU !</span>
                ) : (
                  <span className="tcg-dup-tag">Doublon ×{currentItem.newQuantity}</span>
                )}
              </div>
            </div>

            <div className="tcg-card-caption">
              <div className="tcg-card-caption-name">{currentCard.name}</div>
              <div className="tcg-card-caption-meta">
                {RARITY_LABELS[currentItem.rarity] || currentItem.rarity} · PV {currentCard.hp} /
                ATQ {currentCard.atk} / VIT {currentCard.spd}
              </div>
            </div>

            <p className="tcg-hint">
              {currentIdx + 1 < drawn.length
                ? 'Glisse ou touche la carte pour voir la suivante'
                : 'Glisse ou touche pour voir le résumé du booster'}
            </p>
          </div>
        )}

        {/* ÉTAPE 3 : RÉSUMÉ COMPLET DU BOOSTER */}
        {phase === 'summary' && (
          <div className="modal-box tcg-summary-box">
            <div className="panel-header" style={{ marginBottom: 0 }}>
              <h3 className="panel-title">{title}</h3>
              <span className="panel-meta">
                {newCount > 0
                  ? `${newCount} nouvelle${newCount > 1 ? 's' : ''} !`
                  : 'Tout en doublon'}
              </span>
            </div>

            <div className={`pack-grid ${drawn.length === 5 ? 'five-cards' : ''}`}>
              {drawn.map((item, idx) => {
                const card = cardsById[item.cardId];
                if (!card) return null;
                return (
                  <div
                    key={`${item.cardId}-sum-${idx}`}
                    className={`pack-card-front ${isHighRarity(item.rarity) ? 'shiny' : ''}`}
                    style={{ aspectRatio: '5 / 7' }}
                  >
                    <img src={getCardImageUrl(card.thumbPath)} alt={card.name} />
                    {item.isNew ? (
                      <span className="new-ribbon">NOUVEAU</span>
                    ) : (
                      <span className="dup-ribbon">×{item.newQuantity}</span>
                    )}
                  </div>
                );
              })}
            </div>

            <button type="button" className="btn btn-primary" onClick={onClose}>
              📚 Ranger dans le Bureau
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

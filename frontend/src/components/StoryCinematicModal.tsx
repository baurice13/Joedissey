import React, { useEffect, useMemo, useState } from 'react';
import type { CardData, StoryDialogueLine } from '../../../shared/types';
import { getCardImageUrl } from '../api/serverless';
import { resolveCharacterVisual } from '../data/story-characters';

export interface StoryCinematicModalProps {
  title: string;
  subtitle?: string;
  lines: StoryDialogueLine[];
  cardsById: Record<string, CardData>;
  finishLabel?: string;
  onComplete: () => void;
}

interface ActiveSlotVisual {
  speakerId: string;
  name: string;
  src: string;
  kind: 'cutout' | 'photo';
  tall?: boolean;
  noFlip?: boolean;
  accentColor: string;
}

export const StoryCinematicModal: React.FC<StoryCinematicModalProps> = ({
  title,
  subtitle,
  lines,
  cardsById,
  finishLabel = 'Continuer',
  onComplete,
}) => {
  const [lineIdx, setLineIdx] = useState(0);
  const [visibleChars, setVisibleChars] = useState(0);

  const safeLines = lines.length > 0 ? lines : [];
  const currentLine = safeLines[lineIdx];

  // Reset quand la scène change
  useEffect(() => {
    setLineIdx(0);
    setVisibleChars(0);
  }, [lines]);

  // Effet machine à écrire rapide (16 ms / caractère)
  useEffect(() => {
    if (!currentLine) return;
    setVisibleChars(0);
    const fullLen = currentLine.text.length;
    if (fullLen === 0) return;

    const timer = window.setInterval(() => {
      setVisibleChars((prev) => {
        if (prev >= fullLen) {
          window.clearInterval(timer);
          return fullLen;
        }
        return prev + 2;
      });
    }, 18);

    return () => window.clearInterval(timer);
  }, [lineIdx, currentLine]);

  const getCardFullUrl = useMemo(() => {
    return (cardId: string): string | null => {
      const card = cardsById[cardId];
      if (!card) return null;
      return getCardImageUrl(card.fullPath || card.thumbPath);
    };
  }, [cardsById]);

  // Reconstruit la présence gauche / droite jusqu'à la réplique courante pour un vrai face-à-face
  const { leftChar, rightChar, activeSide, currentVisual } = useMemo(() => {
    let left: ActiveSlotVisual | null = null;
    let right: ActiveSlotVisual | null = null;
    let curSide: 'left' | 'right' | 'center' = 'center';
    let curVis = currentLine
      ? resolveCharacterVisual(currentLine.speakerId, currentLine.pose, getCardFullUrl)
      : null;

    for (let i = 0; i <= lineIdx && i < safeLines.length; i += 1) {
      const l = safeLines[i];
      const vis = resolveCharacterVisual(l.speakerId, l.pose, getCardFullUrl);
      const side = l.side || vis.def.defaultSide;
      if (i === lineIdx) {
        curSide = vis.kind === 'narrator' ? 'center' : side;
        curVis = vis;
      }
      if (vis.kind !== 'narrator' && vis.src) {
        const slot: ActiveSlotVisual = {
          speakerId: l.speakerId,
          name: l.speakerName || vis.def.name,
          src: vis.src,
          kind: vis.kind,
          tall: vis.def.tall,
          noFlip: vis.def.noFlip,
          accentColor: vis.def.accentColor,
        };
        if (side === 'left') {
          left = slot;
        } else if (side === 'right') {
          right = slot;
        }
      }
    }

    return { leftChar: left, rightChar: right, activeSide: curSide, currentVisual: curVis };
  }, [lineIdx, safeLines, currentLine, getCardFullUrl]);

  if (!currentLine || !currentVisual) {
    return null;
  }

  const isTyping = visibleChars < currentLine.text.length;
  const displayedText = isTyping
    ? currentLine.text.slice(0, visibleChars)
    : currentLine.text;
  const isFirst = lineIdx === 0;
  const isLast = lineIdx === safeLines.length - 1;
  const isNarrator = currentVisual.kind === 'narrator';
  const speakerLabel = currentLine.speakerName || currentVisual.def.name;
  const mood = currentLine.mood || 'normal';

  const handleAdvance = () => {
    if (isTyping) {
      setVisibleChars(currentLine.text.length);
      return;
    }
    if (isLast) {
      onComplete();
    } else {
      setLineIdx((idx) => Math.min(safeLines.length - 1, idx + 1));
    }
  };

  const handlePrev = () => {
    if (lineIdx > 0) {
      setLineIdx((idx) => idx - 1);
    }
  };

  return (
    <div
      className="vn-overlay pos-bottom story-cinematic-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`Cinématique ${title}`}
      onClick={handleAdvance}
    >
      {/* En-tête de scène + bouton Passer */}
      <div className="story-cine-topbar" onClick={(e) => e.stopPropagation()}>
        <div className="story-cine-badge">
          <div className="story-cine-title">{title}</div>
          {subtitle && <div className="story-cine-sub">{subtitle}</div>}
        </div>
        <button
          type="button"
          className="vn-skip-btn"
          aria-label="Passer la cinématique"
          onClick={onComplete}
        >
          <span className="vn-skip-label">Passer</span>
        </button>
      </div>

      {/* Zone centrale vide cliquable + scène des 2 personnages face-à-face */}
      <div className="vn-dock story-cine-dock" onClick={(e) => e.stopPropagation()}>
        <div className="story-cine-stage" onClick={handleAdvance}>
          {/* Personnage gauche */}
          <div
            className={`story-cine-actor left ${
              leftChar ? 'present' : ''
            } ${activeSide === 'left' ? 'speaking' : 'dimmed'} ${
              activeSide === 'left' ? `mood-${mood}` : ''
            }`}
          >
            {leftChar &&
              (leftChar.kind === 'cutout' ? (
                <img
                  key={`${leftChar.speakerId}-${leftChar.src}`}
                  className={`story-cine-cutout ${leftChar.tall ? 'tall' : ''} ${
                    leftChar.noFlip ? 'no-flip' : ''
                  }`}
                  src={leftChar.src}
                  alt={leftChar.name}
                  draggable={false}
                />
              ) : (
                <div
                  key={`${leftChar.speakerId}-${leftChar.src}`}
                  className="story-cine-polaroid left"
                >
                  <span className="story-cine-tape" aria-hidden="true" />
                  <img src={leftChar.src} alt={leftChar.name} draggable={false} />
                  <span className="story-cine-polaroid-cap">{leftChar.name}</span>
                </div>
              ))}
          </div>

          {/* Personnage droite */}
          <div
            className={`story-cine-actor right ${
              rightChar ? 'present' : ''
            } ${activeSide === 'right' ? 'speaking' : 'dimmed'} ${
              activeSide === 'right' ? `mood-${mood}` : ''
            }`}
          >
            {rightChar &&
              (rightChar.kind === 'cutout' ? (
                <img
                  key={`${rightChar.speakerId}-${rightChar.src}`}
                  className={`story-cine-cutout ${rightChar.tall ? 'tall' : ''}`}
                  src={rightChar.src}
                  alt={rightChar.name}
                  draggable={false}
                />
              ) : (
                <div
                  key={`${rightChar.speakerId}-${rightChar.src}`}
                  className="story-cine-polaroid right"
                >
                  <span className="story-cine-tape" aria-hidden="true" />
                  <img src={rightChar.src} alt={rightChar.name} draggable={false} />
                  <span className="story-cine-polaroid-cap">{rightChar.name}</span>
                </div>
              ))}
          </div>
        </div>

        {/* Boîte de dialogue dessinée à la main */}
        <div
          className={`modal-box vn-dialogue-box story-cine-box ${
            isNarrator ? 'narrator' : ''
          } mood-${mood}`}
          onClick={handleAdvance}
        >
          <div className="vn-header">
            <span
              className="vn-speaker-tag"
              style={
                !isNarrator
                  ? { background: currentVisual.def.accentColor }
                  : { background: '#e8dec6' }
              }
            >
              {isNarrator ? 'Narration' : speakerLabel}
            </span>
            <span className="vn-step-counter">
              {lineIdx + 1} / {safeLines.length}
            </span>
          </div>

          <p className={`vn-text story-cine-text ${isNarrator || mood === 'whisper' ? 'italic' : ''}`}>
            {displayedText}
            {isTyping && <span className="story-cine-cursor">▍</span>}
          </p>

          <div className="vn-actions" onClick={(e) => e.stopPropagation()}>
            {!isFirst && (
              <button
                type="button"
                className="vn-back-btn"
                aria-label="Réplique précédente"
                onClick={handlePrev}
              >
                <img src="/ui/btn-tuto-back.webp" alt="Retour" draggable={false} />
              </button>
            )}

            <button
              type="button"
              className="btn btn-primary vn-next-btn"
              onClick={handleAdvance}
            >
              {isTyping ? 'Afficher tout ▸' : isLast ? finishLabel : 'Suivant ▸'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

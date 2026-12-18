import React, { useRef } from 'react';
import type { CardData, SkillDefinition } from '../../../shared/types';
import { getCardImageUrl } from '../api/serverless';

interface CardHoldPreviewProps {
  card: CardData | null;
  skillsById: Record<string, SkillDefinition>;
  onClose?: () => void;
}

/**
 * Superposition d'aperçu complet (image Full + stats + compétences)
 * affichée tant que le joueur maintient son doigt sur une carte (ou jusqu'au tap de fermeture).
 */
export const CardHoldPreview: React.FC<CardHoldPreviewProps> = ({ card, skillsById, onClose }) => {
  if (!card) return null;

  const active = card.activeSkillId ? skillsById[card.activeSkillId] : null;
  const passive = card.passiveSkillId ? skillsById[card.passiveSkillId] : null;

  return (
    <div
      className={`hold-preview-backdrop ${onClose ? 'dismissible' : ''}`}
      role="tooltip"
      onClick={() => onClose?.()}
    >
      <div className="hold-preview-box">
        <div className="hold-preview-img">
          <img src={getCardImageUrl(card.fullPath)} alt={card.name} />
          <div className="stats-overlay">
            <span className="stat-badge hp">PV {card.hp}</span>
            <span className="stat-badge atk">ATQ {card.atk}</span>
            <span className="stat-badge spd">VIT {card.spd}</span>
          </div>
        </div>
        <div className="hold-preview-info">
          <div className="hold-preview-name">{card.name}</div>
          <div className="hold-preview-skill">
            {active
              ? `${active.icon} ${active.name} (Én. ${card.energyCost}) : ${active.shortDesc}`
              : '💪 Carte Pures Stats (pas de compétence active)'}
          </div>
          {passive && (
            <div className="hold-preview-passive">
              <strong>Passif ({passive.name}) :</strong> {passive.shortDesc}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * Hook léger pour distinguer un tap court (sélection) d'un appui long (aperçu carte + stats).
 */
export function useCardHold<T>(
  onTap: (item: T) => void,
  onHoldStart: (item: T) => void,
  onHoldEnd: () => void,
  delayMs = 260,
) {
  const timerRef = useRef<number | null>(null);
  const didHoldRef = useRef(false);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  return (item: T) => ({
    onPointerDown: () => {
      didHoldRef.current = false;
      clearTimer();
      timerRef.current = window.setTimeout(() => {
        didHoldRef.current = true;
        onHoldStart(item);
      }, delayMs);
    },
    onPointerUp: () => {
      clearTimer();
      if (didHoldRef.current) {
        didHoldRef.current = false;
        onHoldEnd();
      } else {
        onTap(item);
      }
    },
    onPointerCancel: () => {
      clearTimer();
      if (didHoldRef.current) {
        didHoldRef.current = false;
        onHoldEnd();
      }
    },
    onPointerLeave: () => {
      clearTimer();
      if (didHoldRef.current) {
        didHoldRef.current = false;
        onHoldEnd();
      }
    },
    onContextMenu: (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
    },
  });
}

import React, { useRef } from 'react';
import type { CardData, SkillDefinition } from '../../../shared/types';
import { getCardImageUrl } from '../api/serverless';

interface CardTileProps {
  card: CardData;
  activeSkill: SkillDefinition | null;
  passiveSkill: SkillDefinition | null;
  onSelect: (card: CardData) => void;
  onSkillHoldStart: (card: CardData, active: SkillDefinition | null, passive: SkillDefinition | null) => void;
  onSkillHoldEnd: () => void;
}

export const CardTile: React.FC<CardTileProps> = ({
  card,
  activeSkill,
  passiveSkill,
  onSelect,
  onSkillHoldStart,
  onSkillHoldEnd,
}) => {
  const holdingRef = useRef(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    holdingRef.current = true;
    onSkillHoldStart(card, activeSkill, passiveSkill);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (holdingRef.current) {
      holdingRef.current = false;
      onSkillHoldEnd();
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    // Empêche le menu natif mobile sur appui long (Option A)
    e.preventDefault();
    e.stopPropagation();
  };

  const skillIcon = activeSkill?.icon || passiveSkill?.icon || '💪';

  return (
    <div
      className="card-tile"
      onClick={() => onSelect(card)}
      onContextMenu={handleContextMenu}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onSelect(card);
      }}
    >
      <div className="card-image-wrap">
        <img
          src={getCardImageUrl(card.thumbPath)}
          alt={card.name}
          loading="lazy"
          draggable={false}
        />

        {/* Option A : icône de compétence avec appui long */}
        <button
          type="button"
          className="skill-hold-btn"
          aria-label={`Maintenir pour voir le pouvoir de ${card.name}`}
          onClick={(e) => e.stopPropagation()}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onPointerLeave={handlePointerEnd}
          onContextMenu={handleContextMenu}
        >
          {skillIcon}
        </button>

        {/* Option A : badges de stats dynamiques issus de cards.json */}
        <div className="stats-overlay">
          <span className="stat-badge hp">PV {card.hp}</span>
          <span className="stat-badge atk">ATQ {card.atk}</span>
          <span className="stat-badge spd">VIT {card.spd}</span>
        </div>
      </div>
    </div>
  );
};

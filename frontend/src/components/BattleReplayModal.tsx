import React, { useEffect, useMemo, useRef, useState } from 'react';
import type {
  BattleEvent,
  BattleInitialUnit,
  BattleLog,
  CardData,
  PlayStoryResponse,
  SkillDefinition,
} from '../../../shared/types';
import { getCardImageUrl } from '../api/serverless';

interface BattleReplayModalProps {
  stageTitle: string;
  battle: BattleLog;
  rewards?: PlayStoryResponse['rewards'];
  pvpSummary?: {
    winnerLabel: string;
    subtitle: string;
  };
  cardsById: Record<string, CardData>;
  skillsById: Record<string, SkillDefinition>;
  onClose: () => void;
}

interface UnitRuntime {
  uid: string;
  side: 'player' | 'enemy';
  row: 'front' | 'back';
  cardId: string;
  name: string;
  maxHp: number;
  hp: number;
  shield: number;
  energy: number;
  energyCost: number;
  activeSkillId: string | null;
  passiveSkillId: string | null;
  alive: boolean;
  popup: { text: string; kind: 'dmg' | 'heal' | 'shield' | 'skill'; key: number } | null;
  casting: boolean;
  hitFlash: boolean;
}

function initUnitsMap(initialUnits: BattleInitialUnit[]): Record<string, UnitRuntime> {
  const map: Record<string, UnitRuntime> = {};
  for (const u of initialUnits) {
    map[u.uid] = {
      uid: u.uid,
      side: u.side,
      row: u.row,
      cardId: u.cardId,
      name: u.name,
      maxHp: u.maxHp,
      hp: u.maxHp,
      shield: 0,
      energy: 0,
      energyCost: u.energyCost,
      activeSkillId: u.activeSkillId,
      passiveSkillId: u.passiveSkillId,
      alive: true,
      popup: null,
      casting: false,
      hitFlash: false,
    };
  }
  return map;
}

function applyAllEventsInstant(battle: BattleLog): Record<string, UnitRuntime> {
  const map = initUnitsMap(battle.initialUnits);
  for (const ev of battle.events) {
    if (ev.target && map[ev.target]) {
      const u = map[ev.target];
      if (typeof ev.hp === 'number') u.hp = ev.hp;
      if (typeof ev.maxHp === 'number') u.maxHp = ev.maxHp;
      if (typeof ev.shield === 'number') u.shield = ev.shield;
      if (typeof ev.targetEnergy === 'number') u.energy = ev.targetEnergy;
      if (typeof ev.energy === 'number') u.energy = ev.energy;
      if (ev.type === 'ko') u.alive = false;
    }
    if (ev.type === 'skill_cast' && ev.source && map[ev.source]) {
      map[ev.source].energy = 0;
    }
  }
  return map;
}

const PENTAGON_FRAME_BY_RARITY: Record<string, string> = {
  common: '/ui/pentagon-frame-noir.webp',
  uncommon: '/ui/pentagon-frame-noir-or.webp',
  rare: '/ui/pentagon-frame-rouge-or.webp',
  ultra_rare: '/ui/pentagon-frame-violet-or.webp',
  secret: '/ui/pentagon-frame-or.webp',
};

export const BattleReplayModal: React.FC<BattleReplayModalProps> = ({
  stageTitle,
  battle,
  rewards,
  pvpSummary,
  cardsById,
  skillsById,
  onClose,
}) => {
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [finished, setFinished] = useState(false);
  const [units, setUnits] = useState<Record<string, UnitRuntime>>(() =>
    initUnitsMap(battle.initialUnits),
  );
  const [heldUnit, setHeldUnit] = useState<UnitRuntime | null>(null);

  const eventIdxRef = useRef(0);
  const simTimeRef = useRef(0);
  const popupKeyRef = useRef(0);

  useEffect(() => {
    if (finished) return;
    const stepRealMs = 50;
    const timer = window.setInterval(() => {
      simTimeRef.current += stepRealMs * speed * 1.4;
      const curT = simTimeRef.current;

      const toProcess: BattleEvent[] = [];
      while (
        eventIdxRef.current < battle.events.length &&
        battle.events[eventIdxRef.current].t <= curT
      ) {
        toProcess.push(battle.events[eventIdxRef.current]);
        eventIdxRef.current += 1;
      }

      if (toProcess.length > 0) {
        setUnits((prev) => {
          const next = { ...prev };
          // Reset flash states
          for (const k of Object.keys(next)) {
            if (next[k].hitFlash || next[k].casting) {
              next[k] = { ...next[k], hitFlash: false, casting: false };
            }
          }

          for (const ev of toProcess) {
            popupKeyRef.current += 1;
            const pKey = popupKeyRef.current;

            if (ev.type === 'skill_cast' && ev.source && next[ev.source]) {
              const sk = ev.skillId ? skillsById[ev.skillId] : null;
              next[ev.source] = {
                ...next[ev.source],
                energy: 0,
                casting: true,
                popup: { text: sk ? `${sk.icon} ${sk.name}` : '✨ Skill', kind: 'skill', key: pKey },
              };
            } else if ((ev.type === 'attack' || ev.type === 'skill_hit') && ev.target && next[ev.target]) {
              const totalHit = (ev.damage || 0) + (ev.shieldAbsorbed || 0);
              next[ev.target] = {
                ...next[ev.target],
                hp: typeof ev.hp === 'number' ? ev.hp : next[ev.target].hp,
                shield: typeof ev.shield === 'number' ? ev.shield : next[ev.target].shield,
                energy:
                  typeof ev.targetEnergy === 'number' ? ev.targetEnergy : next[ev.target].energy,
                hitFlash: true,
                popup: { text: `-${totalHit}`, kind: 'dmg', key: pKey },
              };
              if (ev.source && next[ev.source] && ev.type === 'attack') {
                const src = next[ev.source];
                if (src.energyCost > 0) {
                  next[ev.source] = {
                    ...src,
                    energy: Math.min(src.energyCost, src.energy + 1),
                  };
                }
              }
            } else if (ev.type === 'heal' && ev.target && next[ev.target]) {
              next[ev.target] = {
                ...next[ev.target],
                hp: typeof ev.hp === 'number' ? ev.hp : next[ev.target].hp,
                maxHp: typeof ev.maxHp === 'number' ? ev.maxHp : next[ev.target].maxHp,
                popup: { text: `+${ev.amount || 0}`, kind: 'heal', key: pKey },
              };
            } else if (ev.type === 'shield' && ev.target && next[ev.target]) {
              next[ev.target] = {
                ...next[ev.target],
                shield: typeof ev.shield === 'number' ? ev.shield : next[ev.target].shield,
                popup: { text: `🛡️+${ev.amount || 0}`, kind: 'shield', key: pKey },
              };
            } else if (ev.type === 'status' && ev.target && next[ev.target]) {
              const labelMap: Record<string, string> = {
                stun: '⚡ STUN',
                taunt: '🛡️ PROVOC',
                anti_heal: '🚫 SOIN',
                atk_up: '⬆️ ATQ',
                spd_up: '⬆️ VIT',
                energy_up: '⚡+1',
                energy_drain: '⚡-1',
              };
              next[ev.target] = {
                ...next[ev.target],
                energy: typeof ev.energy === 'number' ? ev.energy : next[ev.target].energy,
                popup: {
                  text: labelMap[ev.status || ''] || '✨',
                  kind: 'skill',
                  key: pKey,
                },
              };
            } else if (ev.type === 'ko' && ev.target && next[ev.target]) {
              next[ev.target] = {
                ...next[ev.target],
                hp: 0,
                shield: 0,
                alive: false,
                popup: { text: 'KO', kind: 'dmg', key: pKey },
              };
            }
          }
          return next;
        });
      }

      if (eventIdxRef.current >= battle.events.length && curT >= battle.durationMs + 450) {
        setFinished(true);
      }
    }, stepRealMs);

    return () => window.clearInterval(timer);
  }, [battle, speed, finished, skillsById]);

  const rows = useMemo(() => {
    const list = Object.values(units);
    return {
      enemyBack: list.filter((u) => u.side === 'enemy' && u.row === 'back'),
      enemyFront: list.filter((u) => u.side === 'enemy' && u.row === 'front'),
      playerFront: list.filter((u) => u.side === 'player' && u.row === 'front'),
      playerBack: list.filter((u) => u.side === 'player' && u.row === 'back'),
    };
  }, [units]);

  const renderUnit = (u: UnitRuntime) => {
    const card = cardsById[u.cardId];
    const activeSkill = u.activeSkillId ? skillsById[u.activeSkillId] : null;
    const hpPct = Math.max(0, Math.min(100, Math.round((u.hp / Math.max(1, u.maxHp)) * 100)));
    const energyPct =
      u.energyCost > 0 ? Math.min(100, Math.round((u.energy / u.energyCost) * 100)) : 0;

    return (
      <div
        key={u.uid}
        className={`battle-unit ${u.alive ? '' : 'ko'} ${u.hitFlash ? 'hit' : ''} ${
          u.casting ? 'casting' : ''
        }`}
        onContextMenu={(e) => e.preventDefault()}
      >
        {u.popup && (
          <span key={u.popup.key} className={`battle-popup ${u.popup.kind}`}>
            {u.popup.text}
          </span>
        )}

        <div className="battle-pentagon-shell">
          <div className="battle-pentagon-inner">
            {card && (
              <img
                src={getCardImageUrl(card.tokenPath || card.thumbPath)}
                alt={u.name}
                draggable={false}
              />
            )}
          </div>
          <img
            src={PENTAGON_FRAME_BY_RARITY[card?.rarity || 'common'] || PENTAGON_FRAME_BY_RARITY.common}
            alt=""
            className="battle-pentagon-frame"
            draggable={false}
          />

          {/* Icône de pouvoir Option A avec appui long en combat */}
          <button
            type="button"
            className={`battle-skill-icon ${u.casting ? 'glow' : ''}`}
            onPointerDown={(e) => {
              e.stopPropagation();
              setHeldUnit(u);
            }}
            onPointerUp={() => setHeldUnit(null)}
            onPointerCancel={() => setHeldUnit(null)}
            onPointerLeave={() => setHeldUnit(null)}
            onContextMenu={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            {activeSkill?.icon || '💪'}
          </button>

          {u.shield > 0 && <span className="battle-shield-tag">🛡️{u.shield}</span>}
        </div>

        <div className="battle-bars">
          <div className="hp-bar">
            <div
              className={`hp-fill ${u.side === 'enemy' ? 'enemy' : 'player'}`}
              style={{ width: `${hpPct}%` }}
            />
          </div>
          {u.energyCost > 0 && (
            <div className="en-bar">
              <div className="en-fill" style={{ width: `${energyPct}%` }} />
            </div>
          )}
        </div>
      </div>
    );
  };

  const exclusiveCard = rewards?.exclusiveCardId ? cardsById[rewards.exclusiveCardId] : null;

  return (
    <div className="battle-overlay">
      <div className="battle-stage">
        <div className="battle-topbar">
          <div>
            <div className="battle-stage-title">{stageTitle}</div>
            <div className="battle-stage-sub">Combat 5v5 · Appui long sur une icône = pouvoir</div>
          </div>
          <div className="battle-controls">
            <button
              type="button"
              className={`chip ${speed === 1 ? 'active' : ''}`}
              onClick={() => setSpeed(1)}
            >
              ×1
            </button>
            <button
              type="button"
              className={`chip ${speed === 2 ? 'active' : ''}`}
              onClick={() => setSpeed(2)}
            >
              ×2
            </button>
          </div>
        </div>

        {/* Plateau 5v5 */}
        <div className="battle-board">
          <div className="battle-row">{rows.enemyBack.map(renderUnit)}</div>
          <div className="battle-row front">{rows.enemyFront.map(renderUnit)}</div>
          <div className="battle-divider" />
          <div className="battle-row front">{rows.playerFront.map(renderUnit)}</div>
          <div className="battle-row">{rows.playerBack.map(renderUnit)}</div>
        </div>

        {/* Résultat final en superposition compacte (bannière Victoire animée 3 calques !) */}
        {finished && (
          <div className="battle-result-backdrop">
            <div className="battle-result-card">
              {(pvpSummary
                ? pvpSummary.winnerLabel.includes('Victoire')
                : battle.winner === 'player') ? (
                <div className="victory-banner-stage" aria-label="Victoire !">
                  <img
                    src="/ui/banner-victoire-arriere.webp"
                    alt=""
                    className="vb-layer vb-arriere"
                    draggable={false}
                  />
                  <img
                    src="/ui/banner-victoire-deco.webp"
                    alt=""
                    className="vb-layer vb-deco"
                    draggable={false}
                  />
                  <img
                    src="/ui/banner-victoire-texte.webp"
                    alt="Victoire"
                    className="vb-layer vb-texte"
                    draggable={false}
                  />
                </div>
              ) : (
                <div className="victory-banner-stage" aria-label="Défaite">
                  <img
                    src="/ui/banner-defaite-arriere.webp"
                    alt=""
                    className="vb-layer vb-arriere"
                    draggable={false}
                  />
                  <img
                    src="/ui/banner-defaite-deco.webp"
                    alt=""
                    className="vb-layer vb-deco"
                    draggable={false}
                  />
                  <img
                    src="/ui/banner-defaite-texte.webp"
                    alt="Défaite"
                    className="vb-layer vb-texte-defeat"
                    draggable={false}
                  />
                </div>
              )}
              <div className="battle-result-rewards">
                {pvpSummary ? (
                  <span>{pvpSummary.subtitle}</span>
                ) : (
                  rewards && (
                    <>
                      <span>
                        +{rewards.xpGained} XP PvE (Niv. {rewards.newPveLevel})
                      </span>
                      {rewards.boostersGained > 0 && (
                        <span>🎁 +{rewards.boostersGained} Booster(s)</span>
                      )}
                      {exclusiveCard && (
                        <span style={{ color: 'var(--joe-gold)', fontWeight: 900 }}>
                          👑 Carte Exclusive : {exclusiveCard.name} !
                        </span>
                      )}
                    </>
                  )
                )}
              </div>
              <button type="button" className="btn btn-primary" onClick={onClose}>
                Continuer
              </button>
            </div>
          </div>
        )}

        {/* Info-bulle appui long Option A en combat */}
        {heldUnit && (
          <div className="skill-tooltip">
            <div className="skill-tooltip-title">
              {heldUnit.name} ({heldUnit.hp}/{heldUnit.maxHp} PV)
            </div>
            <div className="skill-tooltip-desc">
              {heldUnit.activeSkillId && skillsById[heldUnit.activeSkillId]
                ? `${skillsById[heldUnit.activeSkillId].icon} ${skillsById[heldUnit.activeSkillId].name} : ${skillsById[heldUnit.activeSkillId].shortDesc}`
                : '💪 Carte Pures Stats'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

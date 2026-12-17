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

export type BattleMode = 'story' | 'tower' | 'pvp';

interface BattleReplayModalProps {
  stageTitle: string;
  mode?: BattleMode;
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

type ActiveStatusKey = 'stun' | 'taunt' | 'anti_heal' | 'atk_up' | 'spd_up';

interface FloatingPopup {
  text: string;
  kind: 'dmg' | 'heal' | 'shield' | 'skill';
  key: number;
  createdAtSim: number;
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
  popups: FloatingPopup[];
  statuses: Partial<Record<ActiveStatusKey, number>>;
  castingUntil: number;
  hitUntil: number;
  healUntil: number;
  lungeUntil: number;
}

const STATUS_META: Record<ActiveStatusKey, { icon: string; label: string; cls: string }> = {
  stun: { icon: '⚡', label: 'Étourdi', cls: 'st-debuff' },
  taunt: { icon: '🛡️', label: 'Provocation', cls: 'st-tank' },
  anti_heal: { icon: '🚫', label: 'Anti-soin', cls: 'st-debuff' },
  atk_up: { icon: '⬆️', label: '+ATQ', cls: 'st-buff' },
  spd_up: { icon: '💨', label: '+VIT', cls: 'st-buff' },
};

const PENTAGON_FRAME_NORMAL: Record<string, string> = {
  common: '/ui/pentagon-frame-noir.webp',
  uncommon: '/ui/pentagon-frame-noir-or.webp',
  rare: '/ui/pentagon-frame-violet-noir.webp',
  ultra_rare: '/ui/pentagon-frame-violet-or.webp',
  secret: '/ui/pentagon-frame-or.webp',
};

const PENTAGON_FRAME_STORY_ENEMY: Record<string, string> = {
  common: '/ui/pentagon-frame-noir-rouge.webp',
  uncommon: '/ui/pentagon-frame-rouge-or.webp',
  rare: '/ui/pentagon-frame-rouge-violet.webp',
  ultra_rare: '/ui/pentagon-frame-violet-rouge.webp',
  secret: '/ui/pentagon-frame-or-rouge.webp',
};

function getPentagonFrame(rarity: string | undefined, isStoryEnemy: boolean): string {
  const r = rarity || 'common';
  if (isStoryEnemy) {
    return PENTAGON_FRAME_STORY_ENEMY[r] || PENTAGON_FRAME_STORY_ENEMY.common;
  }
  return PENTAGON_FRAME_NORMAL[r] || PENTAGON_FRAME_NORMAL.common;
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
      popups: [],
      statuses: {},
      castingUntil: 0,
      hitUntil: 0,
      healUntil: 0,
      lungeUntil: 0,
    };
  }
  return map;
}

export const BattleReplayModal: React.FC<BattleReplayModalProps> = ({
  stageTitle,
  mode = 'story',
  battle,
  rewards,
  pvpSummary,
  cardsById,
  skillsById,
  onClose,
}) => {
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  const [simTime, setSimTime] = useState(0);
  const [units, setUnits] = useState<Record<string, UnitRuntime>>(() =>
    initUnitsMap(battle.initialUnits),
  );
  const [skillBanner, setSkillBanner] = useState<{
    key: number;
    side: 'player' | 'enemy';
    casterName: string;
    skillLabel: string;
  } | null>(null);
  const [heldUnit, setHeldUnit] = useState<UnitRuntime | null>(null);

  const eventIdxRef = useRef(0);
  const simTimeRef = useRef(0);
  const popupKeyRef = useRef(0);
  const bannerTimerRef = useRef<number | null>(null);

  // Petit résumé compact calculé depuis le log complet (MVP, dégâts, soins, durée)
  const matchSummary = useMemo(() => {
    const dmgByUid: Record<string, number> = {};
    const healByUid: Record<string, number> = {};
    let playerTotalDmg = 0;
    let playerTotalHeal = 0;

    const unitByUid = Object.fromEntries(battle.initialUnits.map((u) => [u.uid, u]));

    for (const ev of battle.events) {
      if ((ev.type === 'attack' || ev.type === 'skill_hit') && ev.source) {
        const dealt = (ev.damage || 0) + (ev.shieldAbsorbed || 0);
        dmgByUid[ev.source] = (dmgByUid[ev.source] || 0) + dealt;
        if (unitByUid[ev.source]?.side === 'player') {
          playerTotalDmg += dealt;
        }
      } else if (ev.type === 'heal' && ev.source) {
        const healed = ev.amount || 0;
        healByUid[ev.source] = (healByUid[ev.source] || 0) + healed;
        if (unitByUid[ev.source]?.side === 'player') {
          playerTotalHeal += healed;
        }
      }
    }

    const playerUnits = battle.initialUnits.filter((u) => u.side === 'player');
    let mvpUnit: BattleInitialUnit | null = null;
    let mvpScore = -1;
    let mvpKind: 'dmg' | 'heal' = 'dmg';

    for (const u of playerUnits) {
      const d = dmgByUid[u.uid] || 0;
      const h = healByUid[u.uid] || 0;
      const score = d + h * 0.85;
      if (score > mvpScore) {
        mvpScore = score;
        mvpUnit = u;
        mvpKind = d >= h ? 'dmg' : 'heal';
      }
    }

    const mvpVal = mvpUnit ? (mvpKind === 'dmg' ? dmgByUid[mvpUnit.uid] || 0 : healByUid[mvpUnit.uid] || 0) : 0;

    return {
      playerTotalDmg,
      playerTotalHeal,
      durationSec: Math.max(1, Math.round(battle.durationMs / 100) / 10),
      mvpName: mvpUnit ? mvpUnit.name.split(' ')[0] : null,
      mvpVal,
      mvpKind,
    };
  }, [battle]);

  useEffect(() => {
    return () => {
      if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (finished || paused) return;
    const stepRealMs = 50;
    const timer = window.setInterval(() => {
      simTimeRef.current += stepRealMs * speed * 1.4;
      const curT = simTimeRef.current;
      setSimTime(curT);

      const toProcess: BattleEvent[] = [];
      while (
        eventIdxRef.current < battle.events.length &&
        battle.events[eventIdxRef.current].t <= curT
      ) {
        toProcess.push(battle.events[eventIdxRef.current]);
        eventIdxRef.current += 1;
      }

      let latestBanner: {
        key: number;
        side: 'player' | 'enemy';
        casterName: string;
        skillLabel: string;
      } | null = null;

      setUnits((prev) => {
        let changed = toProcess.length > 0;
        const next: Record<string, UnitRuntime> = { ...prev };

        // Nettoyer les vieux popups & statuts expirés
        for (const k of Object.keys(next)) {
          const u = next[k];
          const freshPopups = u.popups.filter((p) => curT - p.createdAtSim < 950);
          const hasExpiredStatus = Object.values(u.statuses).some(
            (exp) => typeof exp === 'number' && exp <= curT,
          );
          if (freshPopups.length !== u.popups.length || hasExpiredStatus) {
            changed = true;
            const nextStatuses: Partial<Record<ActiveStatusKey, number>> = {};
            if (hasExpiredStatus) {
              for (const [sk, exp] of Object.entries(u.statuses)) {
                if (typeof exp === 'number' && exp > curT) {
                  nextStatuses[sk as ActiveStatusKey] = exp;
                }
              }
            }
            next[k] = {
              ...u,
              popups: freshPopups,
              statuses: hasExpiredStatus ? nextStatuses : u.statuses,
            };
          }
        }

        const pushPopup = (u: UnitRuntime, text: string, kind: FloatingPopup['kind'], key: number) => {
          const list = [...u.popups, { text, kind, key, createdAtSim: curT }];
          return list.slice(-3);
        };

        for (const ev of toProcess) {
          popupKeyRef.current += 1;
          const pKey = popupKeyRef.current;

          if (ev.type === 'skill_cast' && ev.source && next[ev.source]) {
            const caster = next[ev.source];
            const sk = ev.skillId ? skillsById[ev.skillId] : null;
            const skillLabel = sk ? `${sk.icon} ${sk.name}` : '✨ Pouvoir';
            next[ev.source] = {
              ...caster,
              energy: 0,
              castingUntil: curT + 560,
              lungeUntil: curT + 300,
              popups: pushPopup(caster, skillLabel, 'skill', pKey),
            };
            latestBanner = {
              key: pKey,
              side: caster.side,
              casterName: caster.name.split(' ')[0],
              skillLabel,
            };
          } else if ((ev.type === 'attack' || ev.type === 'skill_hit') && ev.target && next[ev.target]) {
            const totalHit = (ev.damage || 0) + (ev.shieldAbsorbed || 0);
            const tgt = next[ev.target];
            const isPurge = ev.skillId === 'purge_buffs';
            const nextStatuses = isPurge
              ? {
                  ...(tgt.statuses.stun ? { stun: tgt.statuses.stun } : {}),
                  ...(tgt.statuses.anti_heal ? { anti_heal: tgt.statuses.anti_heal } : {}),
                }
              : tgt.statuses;

            next[ev.target] = {
              ...tgt,
              hp: typeof ev.hp === 'number' ? ev.hp : tgt.hp,
              shield: typeof ev.shield === 'number' ? ev.shield : tgt.shield,
              energy: typeof ev.targetEnergy === 'number' ? ev.targetEnergy : tgt.energy,
              hitUntil: curT + 280,
              statuses: nextStatuses,
              popups: pushPopup(
                tgt,
                ev.shieldAbsorbed && !ev.damage ? `🛡️-${totalHit}` : `-${totalHit}`,
                'dmg',
                pKey,
              ),
            };

            if (ev.source && next[ev.source] && ev.type === 'attack') {
              const src = next[ev.source];
              next[ev.source] = {
                ...src,
                lungeUntil: curT + 260,
                energy:
                  src.energyCost > 0 ? Math.min(src.energyCost, src.energy + 1) : src.energy,
              };
            }
          } else if (ev.type === 'heal' && ev.target && next[ev.target]) {
            const tgt = next[ev.target];
            next[ev.target] = {
              ...tgt,
              hp: typeof ev.hp === 'number' ? ev.hp : tgt.hp,
              maxHp: typeof ev.maxHp === 'number' ? ev.maxHp : tgt.maxHp,
              healUntil: curT + 340,
              popups: pushPopup(tgt, `+${ev.amount || 0}`, 'heal', pKey),
            };
          } else if (ev.type === 'shield' && ev.target && next[ev.target]) {
            const tgt = next[ev.target];
            next[ev.target] = {
              ...tgt,
              shield: typeof ev.shield === 'number' ? ev.shield : tgt.shield,
              popups: pushPopup(tgt, `🛡️+${ev.amount || 0}`, 'shield', pKey),
            };
          } else if (ev.type === 'status' && ev.target && next[ev.target]) {
            const tgt = next[ev.target];
            const labelMap: Record<string, string> = {
              stun: '⚡ STUN',
              taunt: '🛡️ PROVOC',
              anti_heal: '🚫 SOIN',
              atk_up: '⬆️ ATQ',
              spd_up: '💨 VIT',
              energy_up: '⚡+1',
              energy_drain: '⚡-1',
            };
            const st = ev.status as ActiveStatusKey | undefined;
            const nextStatuses = { ...tgt.statuses };
            if (st && st in STATUS_META && typeof ev.durationMs === 'number' && ev.durationMs > 0) {
              nextStatuses[st] = Math.max(nextStatuses[st] || 0, ev.t + ev.durationMs);
            }
            next[ev.target] = {
              ...tgt,
              energy: typeof ev.energy === 'number' ? ev.energy : tgt.energy,
              statuses: nextStatuses,
              popups: pushPopup(tgt, labelMap[ev.status || ''] || '✨', 'skill', pKey),
            };
          } else if (ev.type === 'ko' && ev.target && next[ev.target]) {
            const tgt = next[ev.target];
            next[ev.target] = {
              ...tgt,
              hp: 0,
              shield: 0,
              alive: false,
              statuses: {},
              castingUntil: 0,
              lungeUntil: 0,
              popups: pushPopup(tgt, 'KO', 'dmg', pKey),
            };
          }
        }

        return changed ? next : prev;
      });

      if (latestBanner) {
        setSkillBanner(latestBanner);
        if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
        bannerTimerRef.current = window.setTimeout(() => {
          setSkillBanner(null);
        }, 1050);
      }

      if (eventIdxRef.current >= battle.events.length && curT >= battle.durationMs + 450) {
        setFinished(true);
      }
    }, stepRealMs);

    return () => window.clearInterval(timer);
  }, [battle, speed, paused, finished, skillsById]);

  const rows = useMemo(() => {
    const list = Object.values(units);
    return {
      enemyBack: list.filter((u) => u.side === 'enemy' && u.row === 'back'),
      enemyFront: list.filter((u) => u.side === 'enemy' && u.row === 'front'),
      playerFront: list.filter((u) => u.side === 'player' && u.row === 'front'),
      playerBack: list.filter((u) => u.side === 'player' && u.row === 'back'),
      playerAlive: list.filter((u) => u.side === 'player' && u.alive).length,
      enemyAlive: list.filter((u) => u.side === 'enemy' && u.alive).length,
    };
  }, [units]);

  const renderUnit = (u: UnitRuntime) => {
    const card = cardsById[u.cardId];
    const activeSkill = u.activeSkillId ? skillsById[u.activeSkillId] : null;
    const isStoryEnemy = mode === 'story' && u.side === 'enemy';

    const effectiveMax = Math.max(1, u.maxHp + u.shield);
    const hpPct = Math.max(0, Math.min(100, Math.round((u.hp / effectiveMax) * 100)));
    const shieldPct =
      u.shield > 0 ? Math.max(4, Math.min(100 - hpPct, Math.round((u.shield / effectiveMax) * 100))) : 0;
    const energyPct =
      u.energyCost > 0 ? Math.min(100, Math.round((u.energy / u.energyCost) * 100)) : 0;

    const isCasting = u.alive && u.castingUntil > simTime;
    const isHit = u.alive && u.hitUntil > simTime;
    const isHealed = u.alive && u.healUntil > simTime;
    const isLunging = u.alive && u.lungeUntil > simTime;
    const isStunned = u.alive && (u.statuses.stun || 0) > simTime;

    const activeStatusKeys = (Object.keys(u.statuses) as ActiveStatusKey[]).filter(
      (k) => (u.statuses[k] || 0) > simTime,
    );

    const lungeClass = isLunging ? (u.side === 'player' ? 'lunge-up' : 'lunge-down') : '';

    return (
      <div
        key={u.uid}
        className={`battle-unit ${u.alive ? '' : 'ko'} ${isHit ? 'hit' : ''} ${
          isHealed ? 'healed' : ''
        } ${isCasting ? 'casting' : ''} ${isStunned ? 'stunned' : ''} ${lungeClass}`}
        onContextMenu={(e) => e.preventDefault()}
      >
        {/* Popups multiples empilables */}
        {u.popups.map((p, idx) => (
          <span
            key={p.key}
            className={`battle-popup ${p.kind}`}
            style={{ top: `${-12 - idx * 14}px` }}
          >
            {p.text}
          </span>
        ))}

        <div className="battle-pentagon-shell">
          <div className="battle-pentagon-inner">
            {card && (
              <img
                src={getCardImageUrl(card.tokenPath || card.thumbPath)}
                alt={u.name}
                draggable={false}
              />
            )}
            {isHit && <div className="battle-hit-flash" />}
            {isHealed && <div className="battle-heal-flash" />}
          </div>
          <img
            src={getPentagonFrame(card?.rarity, isStoryEnemy)}
            alt=""
            className="battle-pentagon-frame"
            draggable={false}
          />

          {/* Icône de pouvoir Option A avec appui long en combat */}
          <button
            type="button"
            className={`battle-skill-icon ${isCasting ? 'glow' : ''}`}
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

          {/* Badges de statuts actifs (Stun, Provoc, Anti-soin, +ATQ, +VIT) */}
          {activeStatusKeys.length > 0 && (
            <div className="battle-status-strip">
              {activeStatusKeys.slice(0, 3).map((stKey) => (
                <span
                  key={stKey}
                  className={`battle-status-badge ${STATUS_META[stKey].cls}`}
                  title={STATUS_META[stKey].label}
                >
                  {STATUS_META[stKey].icon}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="battle-bars">
          <div className="hp-bar">
            <div
              className={`hp-fill ${u.side === 'enemy' ? 'enemy' : 'player'}`}
              style={{ width: `${hpPct}%` }}
            />
            {shieldPct > 0 && (
              <div className="hp-shield-fill" style={{ width: `${shieldPct}%` }} />
            )}
            <span className="hp-bar-num">
              {u.alive ? (u.shield > 0 ? `${u.hp}+${u.shield}` : `${u.hp}`) : 'KO'}
            </span>
          </div>
          {u.energyCost > 0 && (
            <div className="en-bar">
              <div
                className={`en-fill ${energyPct >= 100 ? 'full' : ''}`}
                style={{ width: `${energyPct}%` }}
              />
            </div>
          )}
        </div>
      </div>
    );
  };

  const exclusiveCard = rewards?.exclusiveCardId ? cardsById[rewards.exclusiveCardId] : null;
  const isVictory = pvpSummary
    ? pvpSummary.winnerLabel.includes('Victoire')
    : battle.winner === 'player';

  const heldActiveStatuses = heldUnit
    ? (Object.keys(heldUnit.statuses) as ActiveStatusKey[]).filter(
        (k) => (heldUnit.statuses[k] || 0) > simTime,
      )
    : [];

  return (
    <div className="battle-overlay">
      <div className="battle-stage">
        <div className="battle-topbar">
          <div style={{ minWidth: 0 }}>
            <div className="battle-stage-title">{stageTitle}</div>
            <div className="battle-stage-sub">
              <span className="survivor-pill player">● {rows.playerAlive}</span>
              <span style={{ opacity: 0.55 }}>vs</span>
              <span className="survivor-pill enemy">{rows.enemyAlive} ●</span>
              <span style={{ opacity: 0.7 }}>· Appui long icône = pouvoir</span>
            </div>
          </div>
          <div className="battle-controls">
            <button
              type="button"
              className={`chip ${paused ? 'active' : ''}`}
              aria-label={paused ? 'Reprendre' : 'Pause'}
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? '▶' : '⏸'}
            </button>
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

        {/* Bandeau discret de compétence active lancée (hauteur fixe pour éviter tout saut) */}
        <div className="battle-skill-banner-slot">
          {skillBanner && (
            <div
              key={skillBanner.key}
              className={`battle-skill-banner ${skillBanner.side}`}
            >
              <strong>{skillBanner.casterName}</strong> · {skillBanner.skillLabel}
            </div>
          )}
        </div>

        {/* Plateau 5v5 */}
        <div className="battle-board">
          <div className="battle-row">{rows.enemyBack.map(renderUnit)}</div>
          <div className="battle-row front">{rows.enemyFront.map(renderUnit)}</div>
          <div className="battle-divider" />
          <div className="battle-row front">{rows.playerFront.map(renderUnit)}</div>
          <div className="battle-row">{rows.playerBack.map(renderUnit)}</div>
        </div>

        {/* Résultat final en superposition compacte (bannière Victoire/Défaite animée 3 calques + mini résumé) */}
        {finished && (
          <div className="battle-result-backdrop">
            <div className="battle-result-card">
              {isVictory ? (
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

              {/* Mini ligne sobre de stats sur l'écran de fin */}
              <div className="battle-mini-summary">
                {matchSummary.mvpName && matchSummary.mvpVal > 0 && (
                  <>
                    <span>
                      ⭐ <strong>{matchSummary.mvpName}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span>⚔️ {matchSummary.playerTotalDmg}</span>
                {matchSummary.playerTotalHeal > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>💚 {matchSummary.playerTotalHeal}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>{matchSummary.durationSec}s</span>
              </div>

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
              {heldUnit.name} ({heldUnit.hp}/{heldUnit.maxHp} PV
              {heldUnit.shield > 0 ? ` · 🛡️${heldUnit.shield}` : ''})
            </div>
            <div className="skill-tooltip-desc">
              {heldUnit.activeSkillId && skillsById[heldUnit.activeSkillId]
                ? `${skillsById[heldUnit.activeSkillId].icon} ${skillsById[heldUnit.activeSkillId].name} : ${skillsById[heldUnit.activeSkillId].shortDesc}`
                : '💪 Carte Pures Stats'}
            </div>
            {heldUnit.passiveSkillId && skillsById[heldUnit.passiveSkillId] && (
              <div className="skill-tooltip-desc" style={{ marginTop: 3, opacity: 0.9 }}>
                Passif · {skillsById[heldUnit.passiveSkillId].icon}{' '}
                {skillsById[heldUnit.passiveSkillId].name} :{' '}
                {skillsById[heldUnit.passiveSkillId].shortDesc}
              </div>
            )}
            {heldActiveStatuses.length > 0 && (
              <div className="skill-tooltip-desc" style={{ marginTop: 4, color: 'var(--joe-yellow)' }}>
                Actifs :{' '}
                {heldActiveStatuses
                  .map((k) => `${STATUS_META[k].icon} ${STATUS_META[k].label}`)
                  .join(' · ')}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

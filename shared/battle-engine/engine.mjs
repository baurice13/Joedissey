/**
 * Moteur Autobattler 5v5 déterministe — Joedissey (docs/02-systeme-combat.md)
 * - Zéro dépendance externe (partagé entre tests Node, backend tgcloud V8 et frontend)
 * - Simulation continue (ticks pilotés par VIT), 100 % déterministe (PRNG seedé)
 * - Placement semi-libre : 1 à 3 cartes en ligne Avant (front), le reste en Arrière (back)
 */

const TICK_MS = 100;
const MAX_BATTLE_MS = 60000;
const ACTION_THRESHOLD = 100;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Valide une formation 5v5 : 5 cartes, en formation 2 Avant / 3 Arrière ou 3 Avant / 2 Arrière.
 */
export function validateFormation(slots) {
  if (!Array.isArray(slots) || slots.length !== 5) {
    return { ok: false, error: 'Une équipe doit contenir exactement 5 cartes.' };
  }
  const frontCount = slots.filter((s) => s.row === 'front').length;
  if (frontCount !== 2 && frontCount !== 3) {
    return {
      ok: false,
      error: 'Formation autorisée : 2 Avant / 3 Arrière ou 3 Avant / 2 Arrière.',
    };
  }
  return { ok: true };
}

function makeUnit(slot, side, index, cardDef, pveStatMult = 1) {
  const maxHp = Math.max(1, Math.round(cardDef.hp * pveStatMult));
  const baseAtk = Math.max(1, Math.round(cardDef.atk * pveStatMult));
  const baseSpd = Math.max(1, Math.round(cardDef.spd));
  return {
    uid: `${side}_${index}`,
    side,
    slotIndex: index,
    row: slot.row === 'front' ? 'front' : 'back',
    cardId: cardDef.id,
    name: cardDef.name,
    maxHp,
    hp: maxHp,
    shield: 0,
    baseAtk,
    baseSpd,
    energy: 0,
    energyCost: cardDef.energyCost || 0,
    activeSkillId: cardDef.activeSkillId || null,
    passiveSkillId: cardDef.passiveSkillId || null,
    gauge: 0,
    alive: true,
    tauntUntil: 0,
    stunUntil: 0,
    antiHealUntil: 0,
    atkBuffUntil: 0,
    spdBuffUntil: 0,
  };
}

function effectiveAtk(u, nowMs) {
  return u.atkBuffUntil > nowMs ? Math.round(u.baseAtk * 1.2) : u.baseAtk;
}

function effectiveSpd(u, nowMs) {
  return u.spdBuffUntil > nowMs ? u.baseSpd * 1.25 : u.baseSpd;
}

/**
 * Simule un combat 5v5 complet et retourne le vainqueur + le battleLog chronologique.
 *
 * @param {object} params
 * @param {Array<{cardId:string, row:'front'|'back'}>} params.playerSlots
 * @param {Array<{cardId:string, row:'front'|'back'}>} params.enemySlots
 * @param {Record<string, object>} params.cardsById
 * @param {number} [params.playerStatMult=1] Bonus PvE éventuel
 * @param {number} [params.enemyStatMult=1] Multiplicateur de difficulté PvE/Tour
 * @param {string} [params.seedStr]
 */
export function simulateBattle({
  playerSlots,
  enemySlots,
  cardsById,
  playerStatMult = 1,
  enemyStatMult = 1,
  seedStr = 'joedissey-v1',
  twist = null,
}) {
  const v1 = validateFormation(playerSlots);
  if (!v1.ok) throw new Error(v1.error);
  const v2 = validateFormation(enemySlots);
  if (!v2.ok) throw new Error(v2.error);

  const rand = mulberry32(hashSeed(seedStr));
  const units = [];

  playerSlots.forEach((slot, i) => {
    const def = cardsById[slot.cardId];
    if (!def) throw new Error(`Carte joueur inconnue : ${slot.cardId}`);
    units.push(makeUnit(slot, 'player', i, def, playerStatMult));
  });

  enemySlots.forEach((slot, i) => {
    const def = cardsById[slot.cardId];
    if (!def) throw new Error(`Carte ennemie inconnue : ${slot.cardId}`);
    units.push(makeUnit(slot, 'enemy', i, def, enemyStatMult));
  });

  const events = [];
  const log = (t, type, data) => events.push({ t, type, ...data });

  const getAlive = (side) => units.filter((u) => u.side === side && u.alive);
  const getOpponents = (u) => getAlive(u.side === 'player' ? 'enemy' : 'player');
  const getAllies = (u) => getAlive(u.side);

  function pickPrimaryTarget(attacker, nowMs, preferBack = false) {
    const enemies = getOpponents(attacker);
    if (enemies.length === 0) return null;

    // Provocation prioritaire (sauf ciblage arrière explicite)
    if (!preferBack) {
      const taunters = enemies.filter((e) => e.tauntUntil > nowMs);
      if (taunters.length > 0) return taunters[0];
    }

    const wantedRow = preferBack ? 'back' : 'front';
    const rowEnemies = enemies.filter((e) => e.row === wantedRow);
    const pool = rowEnemies.length > 0 ? rowEnemies : enemies;

    // Cible la plus en face (indice de slot le plus proche)
    return [...pool].sort(
      (a, b) => Math.abs(a.slotIndex - attacker.slotIndex) - Math.abs(b.slotIndex - attacker.slotIndex),
    )[0];
  }

  function applyHeal(target, rawAmount, nowMs, sourceUid, skillId = null) {
    if (!target.alive || rawAmount <= 0) return 0;
    const mult = target.antiHealUntil > nowMs ? 0.3 : 1;
    const amount = Math.max(1, Math.round(rawAmount * mult));
    const before = target.hp;
    target.hp = Math.min(target.maxHp, target.hp + amount);
    const actual = target.hp - before;
    if (actual > 0) {
      log(nowMs, 'heal', {
        source: sourceUid,
        target: target.uid,
        amount: actual,
        hp: target.hp,
        maxHp: target.maxHp,
        skillId,
      });
    }
    return actual;
  }

  function applyShield(target, amount, nowMs, sourceUid, skillId = null) {
    if (!target.alive || amount <= 0) return;
    target.shield += Math.round(amount);
    log(nowMs, 'shield', {
      source: sourceUid,
      target: target.uid,
      amount: Math.round(amount),
      shield: target.shield,
      skillId,
    });
  }

  function applyDamage(attacker, target, rawDamage, nowMs, opts = {}) {
    if (!target.alive || rawDamage <= 0) return;
    let dmg = Math.max(1, Math.round(rawDamage));
    let shieldAbsorbed = 0;

    if (target.shield > 0) {
      if (opts.shieldBreaker) {
        const bonusDmg = dmg * 2;
        if (bonusDmg >= target.shield) {
          shieldAbsorbed = target.shield;
          const remaining = Math.round((bonusDmg - target.shield) / 2);
          target.shield = 0;
          dmg = remaining;
        } else {
          shieldAbsorbed = bonusDmg;
          target.shield -= bonusDmg;
          dmg = 0;
        }
      } else if (dmg >= target.shield) {
        shieldAbsorbed = target.shield;
        dmg -= target.shield;
        target.shield = 0;
      } else {
        shieldAbsorbed = dmg;
        target.shield -= dmg;
        dmg = 0;
      }
    }

    target.hp = Math.max(0, target.hp - dmg);

    // Gain d'énergie au coup reçu (si la cible a une active)
    if (target.alive && target.energyCost > 0) {
      target.energy = Math.min(target.energyCost, target.energy + 1);
    }

    log(nowMs, opts.skillId ? 'skill_hit' : 'attack', {
      source: attacker ? attacker.uid : null,
      target: target.uid,
      damage: dmg,
      shieldAbsorbed,
      hp: target.hp,
      shield: target.shield,
      targetEnergy: target.energy,
      skillId: opts.skillId || null,
    });

    // Passif reflect_15
    if (
      !opts.isReflect &&
      attacker &&
      attacker.alive &&
      target.passiveSkillId === 'reflect_15' &&
      dmg > 0
    ) {
      const reflected = Math.max(1, Math.round(dmg * 0.15));
      applyDamage(target, attacker, reflected, nowMs, { isReflect: true, skillId: 'reflect_15' });
    }

    // KO + passif last_breath_heal
    if (target.hp <= 0 && target.alive) {
      target.alive = false;
      log(nowMs, 'ko', { target: target.uid });
      if (target.passiveSkillId === 'last_breath_heal') {
        const allies = getAllies(target);
        if (allies.length > 0) {
          const wounded = [...allies].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
          applyHeal(wounded, wounded.maxHp * 0.2, nowMs, target.uid, 'last_breath_heal');
        }
      }
    }
  }

  function castActiveSkill(caster, nowMs) {
    const skillId = caster.activeSkillId;
    const atk = effectiveAtk(caster, nowMs);
    caster.energy = 0;
    log(nowMs, 'skill_cast', { source: caster.uid, skillId });

    const allies = getAllies(caster);
    const enemies = getOpponents(caster);
    if (enemies.length === 0) return;

    switch (skillId) {
      case 'heavy_strike': {
        const t = pickPrimaryTarget(caster, nowMs);
        if (t) applyDamage(caster, t, atk * 1.65, nowMs, { skillId });
        break;
      }
      case 'double_hit': {
        const t1 = pickPrimaryTarget(caster, nowMs);
        if (t1) applyDamage(caster, t1, atk * 0.9, nowMs, { skillId });
        const t2 = pickPrimaryTarget(caster, nowMs);
        if (t2) applyDamage(caster, t2, atk * 0.9, nowMs, { skillId });
        break;
      }
      case 'shield_breaker': {
        const t = pickPrimaryTarget(caster, nowMs);
        if (t) applyDamage(caster, t, atk * 1.4, nowMs, { skillId, shieldBreaker: true });
        break;
      }
      case 'snipe_back': {
        const t = pickPrimaryTarget(caster, nowMs, true);
        if (t) applyDamage(caster, t, atk * 1.45, nowMs, { skillId });
        break;
      }
      case 'aoe_front': {
        const front = enemies.filter((e) => e.row === 'front');
        const targets = front.length > 0 ? front : enemies;
        targets.forEach((t) => applyDamage(caster, t, atk * 1.05, nowMs, { skillId }));
        break;
      }
      case 'aoe_back': {
        const back = enemies.filter((e) => e.row === 'back');
        const targets = back.length > 0 ? back : enemies;
        targets.forEach((t) => applyDamage(caster, t, atk * 0.95, nowMs, { skillId }));
        break;
      }
      case 'aoe_all': {
        enemies.forEach((t) => applyDamage(caster, t, atk * 0.8, nowMs, { skillId }));
        break;
      }
      case 'shield_front': {
        const frontAllies = allies.filter((a) => a.row === 'front');
        const targets = frontAllies.length > 0 ? frontAllies : allies;
        targets.forEach((a) => applyShield(a, a.maxHp * 0.25, nowMs, caster.uid, skillId));
        break;
      }
      case 'taunt_shield': {
        applyShield(caster, caster.maxHp * 0.35, nowMs, caster.uid, skillId);
        caster.tauntUntil = nowMs + 5000;
        log(nowMs, 'status', { target: caster.uid, status: 'taunt', durationMs: 5000 });
        break;
      }
      case 'heal_lowest': {
        const wounded = [...allies].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
        if (wounded) applyHeal(wounded, wounded.maxHp * 0.35, nowMs, caster.uid, skillId);
        break;
      }
      case 'heal_all': {
        allies.forEach((a) => applyHeal(a, a.maxHp * 0.22, nowMs, caster.uid, skillId));
        break;
      }
      case 'buff_team_atk': {
        allies.forEach((a) => {
          a.atkBuffUntil = Math.max(a.atkBuffUntil, nowMs + 6000);
          log(nowMs, 'status', { target: a.uid, status: 'atk_up', durationMs: 6000 });
        });
        break;
      }
      case 'buff_team_hp': {
        allies.forEach((a) => {
          const bonus = Math.round(a.maxHp * 0.15);
          a.maxHp += bonus;
          applyHeal(a, bonus, nowMs, caster.uid, skillId);
        });
        break;
      }
      case 'buff_team_spd': {
        allies.forEach((a) => {
          a.spdBuffUntil = Math.max(a.spdBuffUntil, nowMs + 6000);
          log(nowMs, 'status', { target: a.uid, status: 'spd_up', durationMs: 6000 });
        });
        break;
      }
      case 'stun_single': {
        const t = pickPrimaryTarget(caster, nowMs);
        if (t) {
          applyDamage(caster, t, atk * 1.2, nowMs, { skillId });
          if (t.alive) {
            t.stunUntil = Math.max(t.stunUntil, nowMs + 2000);
            log(nowMs, 'status', { target: t.uid, status: 'stun', durationMs: 2000 });
          }
        }
        break;
      }
      case 'anti_heal': {
        const t = pickPrimaryTarget(caster, nowMs);
        if (t) {
          applyDamage(caster, t, atk * 1.3, nowMs, { skillId });
          if (t.alive) {
            t.antiHealUntil = Math.max(t.antiHealUntil, nowMs + 6000);
            log(nowMs, 'status', { target: t.uid, status: 'anti_heal', durationMs: 6000 });
          }
        }
        break;
      }
      case 'energy_drain': {
        const t = pickPrimaryTarget(caster, nowMs);
        if (t) {
          applyDamage(caster, t, atk * 1.15, nowMs, { skillId });
          if (t.alive && t.energy > 0) {
            t.energy = Math.max(0, t.energy - 1);
            log(nowMs, 'status', { target: t.uid, status: 'energy_drain', energy: t.energy });
          }
        }
        break;
      }
      case 'purge_buffs': {
        const t = pickPrimaryTarget(caster, nowMs);
        if (t) {
          t.atkBuffUntil = 0;
          t.spdBuffUntil = 0;
          t.tauntUntil = 0;
          t.shield = 0;
          applyDamage(caster, t, atk * 1.2, nowMs, { skillId });
        }
        break;
      }
      case 'energy_gift': {
        const candidates = allies
          .filter((a) => a.energyCost > 0 && a.uid !== caster.uid)
          .sort((a, b) => a.energy - b.energy)
          .slice(0, 2);
        candidates.forEach((a) => {
          a.energy = Math.min(a.energyCost, a.energy + 1);
          log(nowMs, 'status', { target: a.uid, status: 'energy_up', energy: a.energy });
        });
        break;
      }
      default: {
        const t = pickPrimaryTarget(caster, nowMs);
        if (t) applyDamage(caster, t, atk * 1.3, nowMs, { skillId });
      }
    }
  }

  // --- Twists éventuels de la Tour Mensuelle (t = 0) ---
  if (twist === 'double_energy' || twist === 'boss_overdrive') {
    for (const u of units) {
      if (u.energyCost > 0) {
        u.energy = Math.min(u.energyCost, u.energy + 1);
        log(0, 'status', { target: u.uid, status: 'energy_up', energy: u.energy });
      }
    }
  }
  if (twist === 'shield_wall' || twist === 'boss_overdrive') {
    for (const u of units) {
      applyShield(u, u.maxHp * 0.2, 0, u.uid, 'tower_twist');
    }
  }

  // --- Passifs de début de combat (t = 0) ---
  for (const u of units) {
    if (u.passiveSkillId === 'start_shield') {
      applyShield(u, u.maxHp * 0.15, 0, u.uid, 'start_shield');
    } else if (u.passiveSkillId === 'battlecry_energy') {
      const allies = getAllies(u).filter((a) => a.energyCost > 0);
      if (allies.length > 0) {
        const chosen = allies[Math.floor(rand() * allies.length)];
        chosen.energy = Math.min(chosen.energyCost, chosen.energy + 1);
        log(0, 'status', { target: chosen.uid, status: 'energy_up', energy: chosen.energy });
      }
    }
  }

  // --- Boucle de simulation continue (ticks 100 ms) ---
  let nowMs = 0;
  while (nowMs < MAX_BATTLE_MS) {
    if (getAlive('player').length === 0 || getAlive('enemy').length === 0) break;

    nowMs += TICK_MS;
    const ready = [];

    for (const u of units) {
      if (!u.alive) continue;
      if (u.stunUntil > nowMs) continue;
      // Cadence fluide : une carte à VIT 12 agit environ toutes les ~1.6 s
      u.gauge += effectiveSpd(u, nowMs) * 0.5;
      if (u.gauge >= ACTION_THRESHOLD) {
        ready.push(u);
      }
    }

    // Ordre déterministe : jauge la plus haute, puis VIT, puis joueur d'abord
    ready.sort((a, b) => {
      if (b.gauge !== a.gauge) return b.gauge - a.gauge;
      if (b.baseSpd !== a.baseSpd) return b.baseSpd - a.baseSpd;
      return a.uid.localeCompare(b.uid);
    });

    for (const actor of ready) {
      if (!actor.alive) continue;
      if (getAlive('player').length === 0 || getAlive('enemy').length === 0) break;

      actor.gauge -= ACTION_THRESHOLD;

      if (actor.activeSkillId && actor.energyCost > 0 && actor.energy >= actor.energyCost) {
        castActiveSkill(actor, nowMs);
      } else {
        const target = pickPrimaryTarget(actor, nowMs);
        if (target) {
          if (actor.energyCost > 0) {
            actor.energy = Math.min(actor.energyCost, actor.energy + 1);
          }
          applyDamage(actor, target, effectiveAtk(actor, nowMs), nowMs);
        }
      }
    }
  }

  const playerAlive = getAlive('player');
  const enemyAlive = getAlive('enemy');
  let winner = 'enemy';
  if (playerAlive.length > 0 && enemyAlive.length === 0) {
    winner = 'player';
  } else if (playerAlive.length > 0 && enemyAlive.length > 0) {
    const pRatio = playerAlive.reduce((s, u) => s + u.hp / u.maxHp, 0);
    const eRatio = enemyAlive.reduce((s, u) => s + u.hp / u.maxHp, 0);
    winner = pRatio >= eRatio ? 'player' : 'enemy';
  }

  return {
    winner,
    durationMs: nowMs,
    initialUnits: units.map((u) => ({
      uid: u.uid,
      side: u.side,
      slotIndex: u.slotIndex,
      row: u.row,
      cardId: u.cardId,
      name: u.name,
      maxHp: u.maxHp,
      energyCost: u.energyCost,
      activeSkillId: u.activeSkillId,
      passiveSkillId: u.passiveSkillId,
    })),
    events,
  };
}

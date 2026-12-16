/**
 * Définition des 30 étages de la Tour des Combats Mensuelle (docs/01-game-design.md).
 * - Twists thématiques tous les 5 étages
 * - Ennemis boostés progressivement jusqu'à ×1.55 (au-dessus du niveau max)
 * - Récompenses : +1 booster tous les 5 étages, +2 boosters + 👑 BAJ-024 Gala de Centrale à l'étage 30
 */

export const TOTAL_TOWER_FLOORS = 30;

const FLOOR_COMPOS = [
  ['BAJ-008', 'BAJ-001', 'BAJ-010', 'BAJ-011', 'BAJ-002'],
  ['BAJ-009', 'BAJ-012', 'BAJ-013', 'BAJ-014', 'BAJ-015'],
  ['BAJ-016', 'BAJ-008', 'BAJ-018', 'BAJ-017', 'BAJ-011'],
  ['BAJ-022', 'BAJ-009', 'BAJ-003', 'BAJ-021', 'BAJ-015'],
  ['BAJ-004', 'BAJ-005', 'BAJ-019', 'BAJ-020', 'BAJ-018'],
  ['BAJ-004', 'BAJ-005', 'BAJ-024', 'BAJ-007', 'BAJ-019'],
];

export function currentSeasonId() {
  return new Date().toISOString().slice(0, 7); // ex. "2026-12"
}

export function getTowerFloorDef(floorNumber) {
  const floor = Math.max(1, Math.min(TOTAL_TOWER_FLOORS, floorNumber));
  const isBoss30 = floor === 30;
  const isMilestone = floor % 5 === 0;

  let twist = null;
  let twistLabel = null;
  if (isBoss30) {
    twist = 'boss_overdrive';
    twistLabel = '👑 Gala Final : Bouclier 20 % + Énergie +1 au départ !';
  } else if (floor % 10 === 0) {
    twist = 'shield_wall';
    twistLabel = '🛡️ Mur de Percus : toutes les cartes démarrent avec 20 % de bouclier !';
  } else if (floor % 5 === 0) {
    twist = 'double_energy';
    twistLabel = '⚡ Fanfare Survoltée : toutes les cartes démarrent avec +1 énergie !';
  }

  // Montée progressive : 0.85 (étage 1) → 1.55 (étage 30)
  const enemyStatMult = Math.round((0.85 + ((floor - 1) / 29) * 0.7) * 100) / 100;

  const compoIdx = isBoss30
    ? FLOOR_COMPOS.length - 1
    : Math.min(FLOOR_COMPOS.length - 2, Math.floor((floor - 1) / 6));
  const ids = FLOOR_COMPOS[compoIdx];
  const frontSize = floor % 3 === 0 ? 3 : 2;
  const enemySlots = ids.map((cardId, idx) => ({
    cardId,
    row: idx < frontSize ? 'front' : 'back',
  }));

  return {
    floor,
    title: isBoss30
      ? 'Étage 30 · Boss Gala de Centrale'
      : isMilestone
        ? `Étage ${floor} · Palier Fanfare`
        : `Étage ${floor} / ${TOTAL_TOWER_FLOORS}`,
    enemyStatMult,
    twist,
    twistLabel,
    rewardBoosters: isBoss30 ? 2 : isMilestone ? 1 : 0,
    exclusiveCardId: isBoss30 ? 'BAJ-024' : null,
    xpReward: 20 + floor * 3,
    enemySlots,
  };
}

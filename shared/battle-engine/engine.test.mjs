import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { simulateBattle, validateFormation } from './engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const catalog = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '..', 'data', 'cards.json'), 'utf8'),
);
const cardsById = Object.fromEntries(catalog.cards.map((c) => [c.id, c]));

const samplePlayer = [
  { cardId: 'BAJ-008', row: 'front' },
  { cardId: 'BAJ-009', row: 'front' },
  { cardId: 'BAJ-010', row: 'back' },
  { cardId: 'BAJ-011', row: 'back' },
  { cardId: 'BAJ-005', row: 'back' },
];

const sampleEnemy = [
  { cardId: 'BAJ-001', row: 'front' },
  { cardId: 'BAJ-002', row: 'front' },
  { cardId: 'BAJ-003', row: 'back' },
  { cardId: 'BAJ-013', row: 'back' },
  { cardId: 'BAJ-014', row: 'back' },
];

test('validateFormation exige 5 cartes en 2-3 ou 3-2', () => {
  assert.equal(validateFormation(samplePlayer).ok, true);
  assert.equal(validateFormation(samplePlayer.slice(0, 4)).ok, false);
  assert.equal(
    validateFormation(samplePlayer.map((s) => ({ ...s, row: 'back' }))).ok,
    false,
  );
  assert.equal(
    validateFormation(samplePlayer.map((s, i) => ({ ...s, row: i === 0 ? 'front' : 'back' }))).ok,
    false,
  );
  assert.equal(
    validateFormation(samplePlayer.map((s, i) => ({ ...s, row: i < 3 ? 'front' : 'back' }))).ok,
    true,
  );
});

test('simulateBattle est 100 % déterministe à seed identique', () => {
  const r1 = simulateBattle({
    playerSlots: samplePlayer,
    enemySlots: sampleEnemy,
    cardsById,
    seedStr: 'seed-test-42',
  });
  const r2 = simulateBattle({
    playerSlots: samplePlayer,
    enemySlots: sampleEnemy,
    cardsById,
    seedStr: 'seed-test-42',
  });

  assert.equal(r1.winner, r2.winner);
  assert.equal(r1.durationMs, r2.durationMs);
  assert.deepEqual(r1.events, r2.events);
  assert.ok(r1.events.length > 10);
});

test('La ligne Avant protège la ligne Arrière contre les attaques basiques', () => {
  const res = simulateBattle({
    playerSlots: samplePlayer,
    enemySlots: sampleEnemy,
    cardsById,
    seedStr: 'frontline-check',
  });

  const firstBasicAttack = res.events.find((e) => e.type === 'attack');
  assert.ok(firstBasicAttack);
  const targetUnit = res.initialUnits.find((u) => u.uid === firstBasicAttack.target);
  assert.equal(targetUnit.row, 'front');
});

test('Un multiplicateur de stats élevé garantit la victoire du camp boosté', () => {
  const res = simulateBattle({
    playerSlots: samplePlayer,
    enemySlots: sampleEnemy,
    cardsById,
    playerStatMult: 3,
    enemyStatMult: 0.5,
    seedStr: 'boost-check',
  });
  assert.equal(res.winner, 'player');
});

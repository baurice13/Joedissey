import { db, kv, EndpointError } from 'sdk';
import { eq } from 'sdk/db';
import { decks } from '../schema.js';
import { CARDS_BY_ID } from '../lib/cards-data.js';
import { simulateBattle } from '../lib/battle-engine.js';
import {
  getOrCreateSyncedUser,
  nowUnixSec,
  requireTelegramUser,
} from '../lib/boosters.js';

const TURN_SECONDS = 12;
const DRAFT_STEPS = [
  { side: 'p1', count: 1 },
  { side: 'p2', count: 2 },
  { side: 'p1', count: 2 },
  { side: 'p2', count: 2 },
  { side: 'p1', count: 2 },
  { side: 'p2', count: 1 },
];

function roomKey(roomId) {
  return `pvp:room:${roomId.toUpperCase()}`;
}

function makeRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

async function getUserDeck10(telegramId) {
  const row = await db.select().from(decks).where(eq(decks.id, `${telegramId}:0`)).get();
  if (!row?.cardIdsJson) {
    throw new EndpointError('Construis d’abord ton deck de 10 cartes dans le Bureau !', {
      code: 'NO_DECK',
    });
  }
  const ids = JSON.parse(row.cardIdsJson);
  if (!Array.isArray(ids) || ids.length !== 10) {
    throw new EndpointError('Ton deck doit contenir exactement 10 cartes.', { code: 'INVALID_DECK' });
  }
  return ids;
}

function toFormationSlots(pickedIds, formation) {
  const frontSize = formation === '3-2' ? 3 : 2;
  return pickedIds.map((cardId, idx) => ({
    cardId,
    row: idx < frontSize ? 'front' : 'back',
  }));
}

function finalizeBattleIfReady(room) {
  if (room.stepIndex < DRAFT_STEPS.length || room.status === 'finished') return false;

  const p1Slots = toFormationSlots(room.p1.picked, room.p1.formation);
  const p2Slots = toFormationSlots(room.p2.picked, room.p2.formation);

  room.battle = simulateBattle({
    playerSlots: p1Slots,
    enemySlots: p2Slots,
    cardsById: CARDS_BY_ID,
    playerStatMult: 1,
    enemyStatMult: 1,
    seedStr: `draft:${room.roomId}:${room.createdAt}`,
  });
  room.status = 'finished';
  room.turnDeadline = null;
  room.rev += 1;
  return true;
}

function applyAutoPickIfExpired(room, nowSec) {
  if (room.status !== 'drafting' || !room.turnDeadline || nowSec < room.turnDeadline) {
    return false;
  }

  let mutated = false;
  while (room.status === 'drafting' && room.turnDeadline && nowSec >= room.turnDeadline) {
    const step = DRAFT_STEPS[room.stepIndex];
    const actor = room[step.side];
    const available = actor.deck.filter((id) => !actor.picked.includes(id));
    for (let i = 0; i < step.count && available.length > 0; i++) {
      actor.picked.push(available.shift());
    }
    room.stepIndex += 1;
    room.rev += 1;
    mutated = true;

    if (room.stepIndex >= DRAFT_STEPS.length) {
      finalizeBattleIfReady(room);
      break;
    } else {
      room.turnDeadline = nowSec + TURN_SECONDS;
    }
  }
  return mutated;
}

/**
 * Salle PvP Temps Réel + Draft alterné 10→5 (1 → 2 → 2 → 2 → 2 → 1, timer 12s) via `kv`.
 */
export default async function (input, ctx) {
  const tgUser = requireTelegramUser(ctx);
  const { row: me } = await getOrCreateSyncedUser(tgUser);
  const action = input?.action || 'state';
  const nowSec = nowUnixSec();

  if (action === 'create') {
    const deck = await getUserDeck10(tgUser.id);
    const roomId = makeRoomCode();
    const room = {
      roomId,
      rev: 1,
      status: 'waiting', // waiting | drafting | finished
      createdAt: nowSec,
      stepIndex: 0,
      turnDeadline: null,
      p1: {
        telegramId: tgUser.id,
        displayName: me.displayName,
        deck,
        picked: [],
        formation: '2-3',
      },
      p2: null,
      battle: null,
    };

    await kv.set(roomKey(roomId), room);
    return { room, mySide: 'p1', nowSec };
  }

  const roomId = String(input?.roomId || '').trim().toUpperCase();
  if (!roomId) {
    throw new EndpointError('Code de salle manquant.', { code: 'MISSING_ROOM' });
  }

  const room = await kv.get(roomKey(roomId));
  if (!room) {
    throw new EndpointError(`Salle ${roomId} introuvable ou expirée.`, { code: 'ROOM_NOT_FOUND' });
  }

  if (action === 'join') {
    if (room.p1.telegramId === tgUser.id) {
      return { room, mySide: 'p1', nowSec };
    }
    if (room.p2 && room.p2.telegramId === tgUser.id) {
      return { room, mySide: 'p2', nowSec };
    }
    if (room.status !== 'waiting' || room.p2) {
      throw new EndpointError('Cette salle est déjà complète.', { code: 'ROOM_FULL' });
    }

    const deck = await getUserDeck10(tgUser.id);
    room.p2 = {
      telegramId: tgUser.id,
      displayName: me.displayName,
      deck,
      picked: [],
      formation: '2-3',
    };
    room.status = 'drafting';
    room.stepIndex = 0;
    room.turnDeadline = nowSec + TURN_SECONDS;
    room.rev += 1;

    await kv.set(roomKey(roomId), room);
    return { room, mySide: 'p2', nowSec };
  }

  const mySide =
    room.p1.telegramId === tgUser.id
      ? 'p1'
      : room.p2?.telegramId === tgUser.id
        ? 'p2'
        : null;

  if (!mySide) {
    throw new EndpointError('Tu ne fais pas partie de cette salle.', { code: 'FORBIDDEN' });
  }

  if (action === 'setFormation') {
    const f = input?.formation === '3-2' ? '3-2' : '2-3';
    if (room[mySide].formation !== f) {
      room[mySide].formation = f;
      room.rev += 1;
      await kv.set(roomKey(roomId), room);
    }
    return { room, mySide, nowSec };
  }

  if (action === 'pick') {
    applyAutoPickIfExpired(room, nowSec);
    if (room.status !== 'drafting') {
      await kv.set(roomKey(roomId), room);
      return { room, mySide, nowSec };
    }

    const step = DRAFT_STEPS[room.stepIndex];
    if (step.side !== mySide) {
      throw new EndpointError('C’est au tour de ton adversaire de choisir !', {
        code: 'NOT_YOUR_TURN',
      });
    }

    const cardIds = input?.cardIds;
    if (!Array.isArray(cardIds) || cardIds.length !== step.count) {
      throw new EndpointError(`Choisis exactement ${step.count} carte(s) pour ce tour.`, {
        code: 'INVALID_PICK_COUNT',
      });
    }

    const actor = room[mySide];
    const unique = new Set(cardIds);
    if (unique.size !== cardIds.length) {
      throw new EndpointError('Doublon interdit dans le choix.', { code: 'DUPLICATE_PICK' });
    }
    for (const cid of cardIds) {
      if (!actor.deck.includes(cid) || actor.picked.includes(cid)) {
        throw new EndpointError('Carte non disponible dans ton deck de draft.', {
          code: 'INVALID_PICK_CARD',
        });
      }
    }

    actor.picked.push(...cardIds);
    room.stepIndex += 1;
    room.rev += 1;

    if (room.stepIndex >= DRAFT_STEPS.length) {
      finalizeBattleIfReady(room);
    } else {
      room.turnDeadline = nowSec + TURN_SECONDS;
    }

    await kv.set(roomKey(roomId), room);
    return { room, mySide, nowSec };
  }

  if (action === 'state') {
    const changed = applyAutoPickIfExpired(room, nowSec);
    if (changed) {
      await kv.set(roomKey(roomId), room);
    }

    const lastRev = Number(input?.lastRev || 0);
    if (!changed && lastRev === room.rev) {
      return { unchanged: true, rev: room.rev, nowSec };
    }
    return { room, mySide, nowSec };
  }

  throw new EndpointError('Action salle PvP inconnue.', { code: 'INVALID_ACTION' });
}

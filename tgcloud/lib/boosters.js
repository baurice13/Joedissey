import { db, EndpointError } from 'sdk';
import { eq } from 'sdk/db';
import { users, userCards } from '../schema.js';
import { BOOSTER_POOL, CARDS_BY_ID, CARDS_META } from './cards-data.js';

export const MAX_BOOSTERS = 6;
export const RECHARGE_SECONDS = 2 * 60 * 60; // 1 booster toutes les 2h (7200 s)
export const CARDS_PER_BOOSTER = 5;
export const WELCOME_PACK_SIZE = 10;

// Compte dev/admin pour tests illimités (uniquement @SirAladakk)
export const DEV_INFINITE_BOOSTER_IDS = new Set([6462122351]);
export function isInfiniteBoosterUser(telegramId) {
  return DEV_INFINITE_BOOSTER_IDS.has(Number(telegramId));
}

const CARD_RARITY_MAP = Object.fromEntries(CARDS_META.map((c) => [c.id, c.rarity]));

export function nowUnixSec() {
  return Math.floor(Date.now() / 1000);
}

export function requireTelegramUser(ctx) {
  const user = ctx?.initData?.user;
  if (!user || !user.id) {
    throw new EndpointError('Utilisateur Telegram non authentifié', { code: 'UNAUTHORIZED' });
  }
  return user;
}

export function formatDisplayName(tgUser) {
  return (
    [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ') ||
    (tgUser.username ? `@${tgUser.username}` : `Fanfaron #${tgUser.id}`)
  );
}

/**
 * Calcule l'état courant de la jauge de boosters sans perdre les secondes déjà accumulées.
 */
export function computeBoosterState(energy, lastBoosterAt, nowSec) {
  let currentEnergy = energy;
  let updatedLastAt = lastBoosterAt;

  if (currentEnergy >= MAX_BOOSTERS) {
    // Préserve les boosters bonus (quêtes / Histoire) au-dessus de MAX_BOOSTERS sans régénération auto
    updatedLastAt = nowSec;
  } else {
    const elapsed = Math.max(0, nowSec - lastBoosterAt);
    const gained = Math.floor(elapsed / RECHARGE_SECONDS);
    if (gained > 0) {
      currentEnergy = Math.min(MAX_BOOSTERS, currentEnergy + gained);
      updatedLastAt =
        currentEnergy >= MAX_BOOSTERS ? nowSec : lastBoosterAt + gained * RECHARGE_SECONDS;
    }
  }

  const nextBoosterInSeconds =
    currentEnergy >= MAX_BOOSTERS
      ? null
      : Math.max(1, RECHARGE_SECONDS - Math.max(0, nowSec - updatedLastAt));

  return {
    energy: currentEnergy,
    lastBoosterAt: updatedLastAt,
    maxEnergy: MAX_BOOSTERS,
    rechargeSeconds: RECHARGE_SECONDS,
    nextBoosterInSeconds,
    changed: currentEnergy !== energy || updatedLastAt !== lastBoosterAt,
  };
}

/**
 * Charge le joueur (ou le crée automatiquement à sa 1re visite) et synchronise sa jauge.
 */
export async function getOrCreateSyncedUser(tgUser) {
  const nowSec = nowUnixSec();
  const displayName = formatDisplayName(tgUser);
  const username = tgUser.username || null;

  let row = await db.select().from(users).where(eq(users.telegramId, tgUser.id)).get();

  if (!row) {
    await db
      .insert(users)
      .values({
        telegramId: tgUser.id,
        username,
        displayName,
        boosterEnergy: MAX_BOOSTERS,
        lastBoosterAt: nowSec,
        welcomeClaimed: 0,
      })
      .run();

    row = await db.select().from(users).where(eq(users.telegramId, tgUser.id)).get();
  }

  const booster = computeBoosterState(row.boosterEnergy, row.lastBoosterAt, nowSec);
  if (booster.changed || row.displayName !== displayName || row.username !== username) {
    await db
      .update(users)
      .set({
        boosterEnergy: booster.energy,
        lastBoosterAt: booster.lastBoosterAt,
        displayName,
        username,
      })
      .where(eq(users.telegramId, tgUser.id))
      .run();
    row = {
      ...row,
      boosterEnergy: booster.energy,
      lastBoosterAt: booster.lastBoosterAt,
      displayName,
      username,
    };
  }

  return { row, booster, nowSec };
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickCardFromRarity(preferredRarity) {
  const fallbackOrder = {
    secret: ['secret', 'ultra_rare', 'rare', 'uncommon', 'common'],
    ultra_rare: ['ultra_rare', 'rare', 'uncommon', 'common'],
    rare: ['rare', 'uncommon', 'common'],
    uncommon: ['uncommon', 'common'],
    common: ['common', 'uncommon', 'rare'],
  };

  for (const r of fallbackOrder[preferredRarity] || ['common']) {
    const pool = BOOSTER_POOL[r];
    if (pool && pool.length > 0) {
      return pickRandom(pool);
    }
  }
  return CARDS_META[0].id;
}

function rollRarity(guaranteedUncommonPlus) {
  const r = Math.random();
  if (guaranteedUncommonPlus) {
    // Slot 5 garanti ◆ Peu commune ou mieux
    if (r < 0.01) return 'secret';
    if (r < 0.11) return 'ultra_rare';
    if (r < 0.36) return 'rare';
    return 'uncommon';
  }
  // Slots 1 à 4
  if (r < 0.005) return 'secret';
  if (r < 0.04) return 'ultra_rare';
  if (r < 0.14) return 'rare';
  if (r < 0.38) return 'uncommon';
  return 'common';
}

/**
 * Tire 5 cartes côté serveur (dont la 5e garantie ◆ Peu commune ou mieux).
 */
export function drawBoosterCardIds() {
  const ids = [];
  for (let i = 0; i < CARDS_PER_BOOSTER; i++) {
    const isGuaranteedSlot = i === CARDS_PER_BOOSTER - 1;
    const rarity = rollRarity(isGuaranteedSlot);
    ids.push(pickCardFromRarity(rarity));
  }
  return ids;
}

/**
 * Tire 10 cartes uniques (unicité stricte sur baseCardId) pour le Pack de Bienvenue offert par Babaj,
 * afin de pouvoir pré-remplir immédiatement un deck de 10 cartes valide.
 */
export function drawWelcomePackCardIds() {
  const picked = [];
  const seenBase = new Set();
  const tryAdd = (id) => {
    const baseId = CARDS_BY_ID[id]?.baseCardId || id;
    if (seenBase.has(baseId)) return false;
    seenBase.add(baseId);
    picked.push(id);
    return true;
  };

  const pools = [
    ...(BOOSTER_POOL.common || []),
    ...(BOOSTER_POOL.uncommon || []),
    ...(BOOSTER_POOL.rare || []),
  ];

  // Garantir au moins 1 Rare dans le pack de bienvenue
  if (BOOSTER_POOL.rare?.length > 0) {
    tryAdd(pickRandom(BOOSTER_POOL.rare));
  }

  // Compléter jusqu'à 10 cartes uniques (par baseCardId)
  const shuffled = [...pools].sort(() => Math.random() - 0.5);
  for (const id of shuffled) {
    if (picked.length >= WELCOME_PACK_SIZE) break;
    tryAdd(id);
  }

  return picked;
}

/**
 * Récupère toute la collection d'un joueur sous forme { [cardId]: quantity }.
 */
export async function getUserCollectionMap(telegramId) {
  const rows = await db.select().from(userCards).where(eq(userCards.telegramId, telegramId)).all();
  const collection = {};
  let totalCopies = 0;
  for (const r of rows) {
    collection[r.cardId] = r.quantity;
    totalCopies += r.quantity;
  }
  return {
    collection,
    uniqueOwned: rows.length,
    totalCopies,
  };
}

/**
 * Enregistre des cartes tirées en SQLite et renvoie le détail (isNew, newQuantity).
 */
export async function grantCardsToUser(telegramId, cardIds) {
  const { collection } = await getUserCollectionMap(telegramId);
  const results = [];

  for (const cardId of cardIds) {
    const prevQty = collection[cardId] || 0;
    const newQty = prevQty + 1;
    const compositeId = `${telegramId}:${cardId}`;

    if (prevQty === 0) {
      await db
        .insert(userCards)
        .values({
          id: compositeId,
          telegramId,
          cardId,
          quantity: 1,
        })
        .run();
    } else {
      await db
        .update(userCards)
        .set({ quantity: newQty })
        .where(eq(userCards.id, compositeId))
        .run();
    }

    collection[cardId] = newQty;
    results.push({
      cardId,
      rarity: CARD_RARITY_MAP[cardId] || 'common',
      isNew: prevQty === 0,
      newQuantity: newQty,
    });
  }

  const uniqueOwned = Object.keys(collection).length;
  const totalCopies = Object.values(collection).reduce((acc, q) => acc + q, 0);

  return { cards: results, uniqueOwned, totalCopies };
}

import { db, EndpointError } from 'sdk';
import { eq } from 'sdk/db';
import { userCards, users } from '../schema.js';
import { CARDS_BY_ID } from '../lib/cards-data.js';
import {
  computeBoosterState,
  getOrCreateSyncedUser,
  getUserCollectionMap,
  grantCardsToUser,
  requireTelegramUser,
} from '../lib/boosters.js';

const COST_FOR_BOOSTER = 15;
const COST_FOR_COMMON = 10;

/**
 * Consomme N doublons (en gardant toujours au moins 1 exemplaire de chaque carte possédée).
 */
async function consumeDuplicates(telegramId, countNeeded) {
  const rows = await db
    .select()
    .from(userCards)
    .where(eq(userCards.telegramId, telegramId))
    .all();

  const dupRows = rows
    .filter((r) => r.quantity > 1)
    .sort((a, b) => b.quantity - a.quantity);

  const totalDups = dupRows.reduce((acc, r) => acc + (r.quantity - 1), 0);
  if (totalDups < countNeeded) {
    throw new EndpointError(
      `Pas assez de doublons (${totalDups}/${countNeeded} requis).`,
      { code: 'NOT_ENOUGH_DUPLICATES' },
    );
  }

  let remaining = countNeeded;
  for (const r of dupRows) {
    if (remaining <= 0) break;
    const available = r.quantity - 1;
    const take = Math.min(available, remaining);
    const nextQty = r.quantity - take;
    await db
      .update(userCards)
      .set({ quantity: nextQty })
      .where(eq(userCards.id, r.id))
      .run();
    remaining -= take;
  }
}

/**
 * Recyclage Option C (docs/01-game-design.md) :
 * - mode: 'booster' -> 15 doublons => +1 booster aléatoire
 * - mode: 'common'  -> 10 doublons => 1 Commune (●) manquante au choix
 */
export default async function (input, ctx) {
  const tgUser = requireTelegramUser(ctx);
  const { booster, nowSec } = await getOrCreateSyncedUser(tgUser);
  const mode = input?.mode;

  if (mode === 'booster') {
    await consumeDuplicates(tgUser.id, COST_FOR_BOOSTER);
    const nextEnergy = booster.energy + 1;
    await db
      .update(users)
      .set({ boosterEnergy: nextEnergy })
      .where(eq(users.telegramId, tgUser.id))
      .run();

    const updatedBooster = computeBoosterState(nextEnergy, booster.lastBoosterAt, nowSec);
    const col = await getUserCollectionMap(tgUser.id);
    return {
      ok: true,
      mode: 'booster',
      boosters: {
        energy: updatedBooster.energy,
        maxEnergy: updatedBooster.maxEnergy,
        rechargeSeconds: updatedBooster.rechargeSeconds,
        nextBoosterInSeconds: updatedBooster.nextBoosterInSeconds,
      },
      collection: col.collection,
      uniqueOwned: col.uniqueOwned,
      totalCopies: col.totalCopies,
    };
  }

  if (mode === 'common') {
    const targetCardId = input?.targetCardId;
    const def = CARDS_BY_ID[targetCardId];
    if (!def || def.rarity !== 'common' || def.exclusiveSource) {
      throw new EndpointError('Seule une carte Commune (●) non exclusive peut être choisie.', {
        code: 'INVALID_COMMON_TARGET',
      });
    }

    const { collection } = await getUserCollectionMap(tgUser.id);
    if ((collection[targetCardId] || 0) > 0) {
      throw new EndpointError('Tu possèdes déjà cette Commune !', { code: 'ALREADY_OWNED' });
    }

    await consumeDuplicates(tgUser.id, COST_FOR_COMMON);
    await grantCardsToUser(tgUser.id, [targetCardId]);

    const col = await getUserCollectionMap(tgUser.id);
    return {
      ok: true,
      mode: 'common',
      grantedCardId: targetCardId,
      boosters: {
        energy: booster.energy,
        maxEnergy: booster.maxEnergy,
        rechargeSeconds: booster.rechargeSeconds,
        nextBoosterInSeconds: booster.nextBoosterInSeconds,
      },
      collection: col.collection,
      uniqueOwned: col.uniqueOwned,
      totalCopies: col.totalCopies,
    };
  }

  throw new EndpointError('Mode de recyclage invalide.', { code: 'INVALID_MODE' });
}

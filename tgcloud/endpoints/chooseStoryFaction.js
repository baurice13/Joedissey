import { db, EndpointError } from 'sdk';
import { eq } from 'sdk/db';
import { users } from '../schema.js';
import { getOrCreateSyncedUser, requireTelegramUser } from '../lib/boosters.js';

const VALID_FACTIONS = new Set(['adr', 'forum', 'musics', 'raid']);

/**
 * Enregistre la famille d'asso de parrainage attribuée par le Choixpeau du PCS
 * (L'ADR, Le Forum, Musics, ou Le RAID). Idempotent si déjà choisi.
 */
export default async function (input, ctx) {
  const tgUser = requireTelegramUser(ctx);
  const { row } = await getOrCreateSyncedUser(tgUser);

  // Si le joueur a déjà une famille d'asso, on la renvoie sans bloquer (anti-bug double appel)
  if (row.storyFaction && VALID_FACTIONS.has(row.storyFaction)) {
    return {
      storyFaction: row.storyFaction,
      alreadySet: true,
    };
  }

  const requested = String(input?.faction || '').toLowerCase();
  const faction = VALID_FACTIONS.has(requested)
    ? requested
    : ['adr', 'forum', 'musics', 'raid'][Math.floor(Math.random() * 4)];

  await db
    .update(users)
    .set({ storyFaction: faction })
    .where(eq(users.telegramId, tgUser.id))
    .run();

  return {
    storyFaction: faction,
    alreadySet: false,
  };
}

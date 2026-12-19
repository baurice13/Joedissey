import { db } from 'sdk';
import { eq } from 'sdk/db';
import { users } from '../schema.js';
import { getOrCreateSyncedUser, grantCardsToUser, requireTelegramUser } from '../lib/boosters.js';

const INSTRUMENT_REWARD_CARD = {
  trompette: 'BAJ-010',
  tenor: 'BAJ-011',
  alto: 'BAJ-011',
  baryton: 'BAJ-011',
  trombone: 'BAJ-013',
  euphonium: 'BAJ-015',
  soubasophone: 'BAJ-009',
  percussions: 'BAJ-008',
};

const VALID_INSTRUMENTS = Object.keys(INSTRUMENT_REWARD_CARD);

/**
 * Enregistre l'instrument attribué à la fin du Stage 3-2 (une UNIQUE fois par joueur)
 * et offre la carte correspondante dans la collection.
 */
export default async function (input, ctx) {
  const tgUser = requireTelegramUser(ctx);
  const { row } = await getOrCreateSyncedUser(tgUser);

  // Protection stricte : 1 seule fois par compte (jamais de 2e carte)
  if (row.storyInstrument && INSTRUMENT_REWARD_CARD[row.storyInstrument]) {
    return {
      storyInstrument: row.storyInstrument,
      rewardCardId: null,
      alreadySet: true,
    };
  }

  const requested = String(input?.instrument || '').toLowerCase();
  const instrument = INSTRUMENT_REWARD_CARD[requested]
    ? requested
    : VALID_INSTRUMENTS[Math.floor(Math.random() * VALID_INSTRUMENTS.length)];

  const rewardCardId = INSTRUMENT_REWARD_CARD[instrument];

  await db
    .update(users)
    .set({ storyInstrument: instrument })
    .where(eq(users.telegramId, tgUser.id))
    .run();

  await grantCardsToUser(tgUser.id, [rewardCardId]);

  return {
    storyInstrument: instrument,
    rewardCardId,
    alreadySet: false,
  };
}

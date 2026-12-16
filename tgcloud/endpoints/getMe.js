import { EndpointError } from 'sdk';

/**
 * Endpoint de vérification Phase 0 :
 * Retourne les infos utilisateur Telegram vérifiées cryptographiquement par tgcloud.
 */
export default async function (_input, ctx) {
  const user = ctx?.initData?.user;
  if (!user || !user.id) {
    throw new EndpointError('Utilisateur Telegram non authentifié', { code: 'UNAUTHORIZED' });
  }

  const displayName =
    [user.first_name, user.last_name].filter(Boolean).join(' ') ||
    (user.username ? `@${user.username}` : `Fanfaron #${user.id}`);

  return {
    telegramId: user.id,
    firstName: user.first_name || '',
    lastName: user.last_name || null,
    username: user.username || null,
    displayName,
    startParam: ctx.initData.start_param || null,
    serverTime: new Date().toISOString(),
  };
}

import { api } from 'sdk';

/**
 * Handler officiel Telegram Serverless pour les messages reçus par le bot.
 * Répond à /start pour accueillir le joueur et l'inviter à ouvrir la Mini App.
 */
export default async function (message) {
  if (!message?.chat?.id) return;

  const text = (message.text || '').trim();
  if (!text.startsWith('/start')) return;

  const firstName = message.from?.first_name || 'Fanfaron';
  await api.sendMessage({
    chat_id: message.chat.id,
    text: `🎺 Salut ${firstName} !\n\nBienvenue dans *Joedissey*, le jeu de cartes & autobattler 5v5 de La Band'à Joe.\n\nClique sur le bouton ci-dessous pour entrer dans ta Chambre étudiante !`,
    parse_mode: 'Markdown',
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: '🎺 Ouvrir Joedissey',
            web_app: { url: 'https://app8904044586.tgcloud.ai/' },
          },
        ],
      ],
    },
  });
}

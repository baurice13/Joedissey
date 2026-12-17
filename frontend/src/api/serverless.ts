interface TelegramServerlessError {
  type: string;
  message: string;
  parameters?: Record<string, unknown>;
}

interface TelegramWebApp {
  ready: () => void;
  expand: () => void;
  initData?: string;
  initDataUnsafe?: {
    user?: {
      id: number;
      first_name: string;
      last_name?: string;
      username?: string;
    };
    start_param?: string;
  };
  Serverless?: {
    call: <T = unknown>(
      endpoint: string,
      inputOrCallback: unknown,
      callback?: (err: TelegramServerlessError | null, result?: T) => void,
    ) => void;
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp;
    };
  }
}

export function getTelegramWebApp(): TelegramWebApp | null {
  return window.Telegram?.WebApp ?? null;
}

export function isInsideTelegram(): boolean {
  const tg = getTelegramWebApp();
  return Boolean(tg && tg.initData && tg.initData.length > 0);
}

/**
 * Wrapper Promise typé autour de Telegram.WebApp.Serverless.call
 */
export function callServerless<TResult, TInput = Record<string, unknown>>(
  endpoint: string,
  input?: TInput,
): Promise<TResult> {
  return new Promise((resolve, reject) => {
    const tg = getTelegramWebApp();
    if (!tg?.Serverless?.call) {
      reject(new Error('OUTSIDE_TELEGRAM'));
      return;
    }

    const cb = (err: TelegramServerlessError | null, result?: TResult) => {
      if (err) {
        reject(new Error(err.message || err.type || 'Erreur inconnue'));
        return;
      }
      resolve(result as TResult);
    };

    if (input !== undefined) {
      tg.Serverless.call<TResult>(endpoint, input, cb);
    } else {
      tg.Serverless.call<TResult>(endpoint, cb);
    }
  });
}

/**
 * Base URL des images WebP de cartes :
 * - En prod : URL GitHub Pages configurée via VITE_CARDS_BASE_URL
 * - En dev local : ./cards (généré par `npm run generate:cards`)
 */
export function getCardImageUrl(relativePath: string): string {
  const base = (import.meta.env.VITE_CARDS_BASE_URL as string | undefined)?.replace(/\/+$/, '') || './cards';
  return `${base}/${relativePath.replace(/^\/+/, '')}`;
}

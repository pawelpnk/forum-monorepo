import type { ApiError } from './errors';
import { isApiError } from './errors';

export type ApiClient = {
  post<T>(path: string, body?: unknown): Promise<T>;
  get<T>(path: string): Promise<T>;
};

type CreateApiClientArgs = {
  baseUrl: string;
  fetchFn?: typeof fetch;
};

export function createApiClient({
  baseUrl,
  fetchFn = fetch,
}: CreateApiClientArgs): ApiClient {
  const normalizedBase = baseUrl.replace(/\/+$/, '');

  return {
    async post<T>(path: string, body?: unknown): Promise<T> {
      const url = `${normalizedBase}${path.startsWith('/') ? '' : '/'}${path}`;

      const res = await fetchFn(url, {
        method: 'POST',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      });

      const text = await res.text();
      const data = text ? safeJsonParse(text) : null;

      if (!res.ok) {
        if (isApiError(data)) {
          throw data;
        }

        throw {
          error: {
            code: 'unknown_error',
            message: pickUsefulMessage(data, text) ?? 'Request failed',
            details: {},
          },
        } satisfies ApiError;
      }

      return data as T;
    },

    async get<T>(path: string): Promise<T> {
      const url = `${normalizedBase}${path.startsWith('/') ? '' : '/'}${path}`;

      const res = await fetchFn(url, {
        method: 'GET',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
        },
      });

      const text = await res.text();
      const data = text ? safeJsonParse(text) : null;

      if (!res.ok) {
        if (isApiError(data)) {
          throw data;
        }

        throw {
          error: {
            code: 'unknown_error',
            message: pickUsefulMessage(data, text) ?? 'Request failed',
            details: {},
          },
        } satisfies ApiError;
      }

      return data as T;
    },
  };
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function pickUsefulMessage(data: unknown, rawText: string): string | null {
  if (data && typeof data === 'object' && 'message' in (data as any)) {
    const message = (data as any).message;
    if (typeof message === 'string' && message.trim().length > 0) return message;
  }

  if (rawText && rawText.trim().length > 0 && rawText.trim().length <= 140) {
    return rawText.trim();
  }

  return null;
}

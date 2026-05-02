import type { ApiError } from './errors';
import { isApiError } from './errors';

export type ApiClient = {
  get<T>(path: string): Promise<T>;
  post<T>(path: string, body?: unknown): Promise<T>;
  patch<T>(path: string, body?: unknown): Promise<T>;
  delete<T>(path: string, body?: unknown): Promise<T>;
};

type CreateApiClientArgs = {
  baseUrl: string;
  fetchFn?: typeof fetch;
  getAccessToken?: () => string | null;
};

export function createApiClient({
  baseUrl,
  fetchFn = fetch,
  getAccessToken,
}: CreateApiClientArgs): ApiClient {
  const normalizedBase = baseUrl.replace(/\/+$/, '');

  async function request<T>(
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
    path: string,
    body?: unknown,
  ): Promise<T> {
    const url = `${normalizedBase}${path.startsWith('/') ? '' : '/'}${path}`;
    const accessToken = getAccessToken?.();

    const res = await fetchFn(url, {
      method,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(method !== 'GET' ? { 'Content-Type': 'application/json' } : {}),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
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
  }

  return {
    get<T>(path: string): Promise<T> {
      return request<T>('GET', path);
    },

    post<T>(path: string, body?: unknown): Promise<T> {
      return request<T>('POST', path, body);
    },

    patch<T>(path: string, body?: unknown): Promise<T> {
      return request<T>('PATCH', path, body);
    },

    delete<T>(path: string, body?: unknown): Promise<T> {
      return request<T>('DELETE', path, body);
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
  if (data && typeof data === 'object' && 'message' in data) {
    const message = data.message;

    if (typeof message === 'string' && message.trim().length > 0) {
      return message;
    }
  }

  if (rawText && rawText.trim().length > 0 && rawText.trim().length <= 140) {
    return rawText.trim();
  }

  return null;
}

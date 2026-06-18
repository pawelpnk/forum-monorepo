import type { ApiError } from './errors';
import { isApiError } from './errors';

export type ApiClient = {
  get<T>(path: string): Promise<T>;
  post<T>(path: string, body?: unknown): Promise<T>;
  put<T>(path: string, body?: unknown): Promise<T>;
  patch<T>(path: string, body?: unknown): Promise<T>;
  delete<T>(path: string, body?: unknown): Promise<T>;
};

type CreateApiClientArgs = {
  baseUrl: string;
  fetchFn?: typeof fetch;
  getAccessToken?: () => string | null;
  shouldRefreshAccessToken?: () => boolean;
  refreshAccessToken?: () => Promise<string | null>;
  onAuthFailed?: () => void;
  onApiError?: (error: ApiError) => void | Promise<void>;
};

export function createApiClient({
  baseUrl,
  fetchFn = fetch,
  getAccessToken,
  shouldRefreshAccessToken,
  refreshAccessToken,
  onAuthFailed,
  onApiError,
}: CreateApiClientArgs): ApiClient {
  const normalizedBase = baseUrl.replace(/\/+$/, '');
  let refreshPromise: Promise<string | null> | null = null;

  async function fetchResponse(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    body?: unknown,
    accessToken?: string | null,
  ) {
    const url = `${normalizedBase}${path.startsWith('/') ? '' : '/'}${path}`;

    return fetchFn(url, {
      method,
      credentials: 'include',
      headers: requestHeaders(method, body, accessToken),
      body: requestBody(body),
    });
  }

  async function parseResponse<T>(res: Response): Promise<T> {
    const text = await res.text();
    const data = text ? safeJsonParse(text) : null;

    if (!res.ok) {
      const error = isApiError(data)
        ? data
        : ({
            error: {
              code: 'unknown_error',
              message: pickUsefulMessage(data, text) ?? 'Request failed',
              details: {},
            },
          } satisfies ApiError);

      await notifyApiError(error);
      throw error;
    }

    return data as T;
  }

  async function notifyApiError(error: ApiError) {
    try {
      await onApiError?.(error);
    } catch {
      // Keep the original API failure as the request result.
    }
  }

  async function resolveRefreshAccessToken() {
    if (!refreshAccessToken) return null;

    if (!refreshPromise) {
      refreshPromise = refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
    }

    return refreshPromise;
  }

  async function refreshAccessTokenOrFail() {
    try {
      return await resolveRefreshAccessToken();
    } catch (error) {
      onAuthFailed?.();
      throw error;
    }
  }

  async function accessTokenForRequest() {
    if (!shouldRefreshAccessToken?.()) {
      return getAccessToken?.() ?? null;
    }

    const accessToken = await refreshAccessTokenOrFail();

    if (accessToken) return accessToken;

    const error = {
      error: {
        code: 'unauthorized',
        message: 'Unable to refresh session',
        details: {},
      },
    } satisfies ApiError;

    onAuthFailed?.();
    await notifyApiError(error);
    throw error;
  }

  async function request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    body?: unknown,
    accessTokenOverride?: string | null,
    hasRetried = false,
  ): Promise<T> {
    const accessToken = accessTokenOverride ?? (await accessTokenForRequest());
    const res = await fetchResponse(method, path, body, accessToken);

    if (res.status === 401 && refreshAccessToken && !hasRetried) {
      const newAccessToken = await refreshAccessTokenOrFail();

      if (newAccessToken) {
        return request<T>(method, path, body, newAccessToken, true);
      }

      onAuthFailed?.();
    }

    if (res.status === 401 && hasRetried) {
      onAuthFailed?.();
    }

    return parseResponse<T>(res);
  }

  return {
    get<T>(path: string): Promise<T> {
      return request<T>('GET', path);
    },

    post<T>(path: string, body?: unknown): Promise<T> {
      return request<T>('POST', path, body);
    },

    put<T>(path: string, body?: unknown): Promise<T> {
      return request<T>('PUT', path, body);
    },

    patch<T>(path: string, body?: unknown): Promise<T> {
      return request<T>('PATCH', path, body);
    },

    delete<T>(path: string, body?: unknown): Promise<T> {
      return request<T>('DELETE', path, body);
    },
  };
}

function isFormDataBody(body: unknown): body is FormData {
  return typeof FormData !== 'undefined' && body instanceof FormData;
}

function requestHeaders(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  body: unknown,
  accessToken?: string | null,
): HeadersInit {
  return {
    Accept: 'application/json',
    ...(method !== 'GET' && !isFormDataBody(body)
      ? { 'Content-Type': 'application/json' }
      : {}),
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
  };
}

function requestBody(body: unknown): BodyInit | undefined {
  if (body === undefined) return undefined;
  if (isFormDataBody(body)) return body;

  return JSON.stringify(body);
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

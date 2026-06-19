import type { ApiError } from './errors';
import { isApiError } from './errors';
import { debugError, debugInfo } from '../debug/debugLog';

export type ApiClient = {
  get<T>(path: string, options?: RequestOptions): Promise<T>;
  post<T>(
    path: string,
    body?: unknown,
    options?: RequestOptions,
  ): Promise<T>;
  put<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
  patch<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
  delete<T>(
    path: string,
    body?: unknown,
    options?: RequestOptions,
  ): Promise<T>;
};

type RequestOptions = {
  timeoutMs?: number;
};

type CreateApiClientArgs = {
  baseUrl: string;
  fetchFn?: typeof fetch;
  requestTimeoutMs?: number;
  refreshTimeoutMs?: number;
  getAccessToken?: () => string | null;
  shouldRefreshAccessToken?: () => boolean;
  refreshAccessToken?: () => Promise<string | null>;
  onAuthFailed?: () => void;
  onApiError?: (error: ApiError) => void | Promise<void>;
};

const DEFAULT_REQUEST_TIMEOUT_MS = 30_000;
const DEFAULT_REFRESH_TIMEOUT_MS = 10_000;

export function createApiClient({
  baseUrl,
  fetchFn = fetch,
  requestTimeoutMs = DEFAULT_REQUEST_TIMEOUT_MS,
  refreshTimeoutMs = DEFAULT_REFRESH_TIMEOUT_MS,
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
    options: RequestOptions = {},
  ) {
    const url = `${normalizedBase}${path.startsWith('/') ? '' : '/'}${path}`;
    const timeoutMs = options.timeoutMs ?? requestTimeoutMs;
    const abortController = new AbortController();

    debugInfo('api', 'request fetch start', {
      method,
      path,
      timeoutMs,
      hasAccessToken: Boolean(accessToken),
    });

    const fetchPromise = fetchFn(url, {
      method,
      credentials: 'include',
      headers: requestHeaders(method, body, accessToken),
      body: requestBody(body),
      signal: abortController.signal,
    });

    return withTimeout(fetchPromise, {
      timeoutMs,
      onTimeout: () => {
        abortController.abort();
      },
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
      debugInfo('api', 'refresh start', { timeoutMs: refreshTimeoutMs });
      refreshPromise = withTimeout(refreshAccessToken(), {
        timeoutMs: refreshTimeoutMs,
      })
        .then((accessToken) => {
          debugInfo('api', 'refresh success', {
            hasAccessToken: Boolean(accessToken),
          });

          return accessToken;
        })
        .catch((error: unknown) => {
          debugError('api', 'refresh failure', { error });
          throw error;
        })
        .finally(() => {
          refreshPromise = null;
        });
    } else {
      debugInfo('api', 'refresh using existing promise');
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
    const refreshRequired = shouldRefreshAccessToken?.() ?? false;
    const currentAccessToken = getAccessToken?.() ?? null;

    debugInfo('api', 'accessTokenForRequest evaluated', {
      hasAccessToken: Boolean(currentAccessToken),
      shouldRefreshAccessToken: refreshRequired,
    });

    if (!refreshRequired) {
      debugInfo('api', 'accessTokenForRequest refresh skipped', {
        hasReturnedAccessToken: Boolean(currentAccessToken),
      });

      return currentAccessToken;
    }

    debugInfo('api', 'accessTokenForRequest refresh required', {
      hadAccessToken: Boolean(currentAccessToken),
    });

    const accessToken = await refreshAccessTokenOrFail();

    if (accessToken) {
      debugInfo('api', 'accessTokenForRequest returning refreshed token', {
        hasReturnedAccessToken: true,
      });

      return accessToken;
    }

    const error = {
      error: {
        code: 'unauthorized',
        message: 'Unable to refresh session',
        details: {},
      },
    } satisfies ApiError;

    debugError('api', 'accessTokenForRequest generated unauthorized error', {
      error,
    });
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
    options: RequestOptions = {},
  ): Promise<T> {
    debugInfo('api', 'request start', { method, path, hasRetried });

    try {
      const accessToken = accessTokenOverride ?? (await accessTokenForRequest());

      debugInfo('api', 'request access token resolved', {
        method,
        path,
        hasRetried,
        hasAccessToken: Boolean(accessToken),
        usedAccessTokenOverride: accessTokenOverride !== undefined,
      });

      const res = await fetchResponse(method, path, body, accessToken, options);

      debugInfo('api', 'fetch response status', {
        method,
        path,
        hasRetried,
        status: res.status,
      });

      if (res.status === 401 && refreshAccessToken && !hasRetried) {
        const newAccessToken = await refreshAccessTokenOrFail();

        if (newAccessToken) {
          return request<T>(method, path, body, newAccessToken, true, options);
        }

        onAuthFailed?.();
      }

      if (res.status === 401 && hasRetried) {
        onAuthFailed?.();
      }

      const parsedResponse = await parseResponse<T>(res);

      debugInfo('api', 'request completion', {
        method,
        path,
        hasRetried,
        status: res.status,
      });

      return parsedResponse;
    } catch (error) {
      debugError('api', 'request completion with error', {
        method,
        path,
        hasRetried,
        error,
      });

      throw error;
    }
  }

  return {
    get<T>(path: string, options?: RequestOptions): Promise<T> {
      return request<T>('GET', path, undefined, undefined, false, options);
    },

    post<T>(
      path: string,
      body?: unknown,
      options?: RequestOptions,
    ): Promise<T> {
      return request<T>('POST', path, body, undefined, false, options);
    },

    put<T>(
      path: string,
      body?: unknown,
      options?: RequestOptions,
    ): Promise<T> {
      return request<T>('PUT', path, body, undefined, false, options);
    },

    patch<T>(
      path: string,
      body?: unknown,
      options?: RequestOptions,
    ): Promise<T> {
      return request<T>('PATCH', path, body, undefined, false, options);
    },

    delete<T>(
      path: string,
      body?: unknown,
      options?: RequestOptions,
    ): Promise<T> {
      return request<T>('DELETE', path, body, undefined, false, options);
    },
  };
}

function withTimeout<T>(
  promise: Promise<T>,
  {
    timeoutMs,
    onTimeout,
  }: {
    timeoutMs: number;
    onTimeout?: () => void;
  },
) {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) return promise;

  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  const timeoutPromise = new Promise<T>((_resolve, reject) => {
    timeoutId = setTimeout(() => {
      let abortExecuted = false;

      if (onTimeout) {
        onTimeout();
        abortExecuted = true;
      }

      debugError('api', 'request timeout', {
        timeoutMs,
        abortExecuted,
      });
      reject(requestTimeoutError(timeoutMs));
    }, timeoutMs);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  });
}

function requestTimeoutError(timeoutMs: number): ApiError {
  return {
    error: {
      code: 'request_timeout',
      message: `Request timed out after ${formatTimeoutDuration(timeoutMs)}`,
      details: { timeout_ms: timeoutMs },
    },
  };
}

function formatTimeoutDuration(timeoutMs: number) {
  if (timeoutMs < 1000) return `${timeoutMs} milliseconds`;

  const seconds = Math.round(timeoutMs / 1000);
  return `${seconds} ${seconds === 1 ? 'second' : 'seconds'}`;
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

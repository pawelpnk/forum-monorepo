import type { ApiError } from './errors';
import { isApiError } from './errors';

export type ApiClient = {
  get<T>(path: string, options?: RequestOptions): Promise<T>;
  getBlob(path: string, options?: RequestOptions): Promise<Blob>;
  post<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
  put<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
  patch<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
  delete<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
};

type RequestOptions = {
  timeoutMs?: number;
  accept?: string;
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
    const url = requestUrl(path);
    const timeoutMs = options.timeoutMs ?? requestTimeoutMs;
    const abortController = new AbortController();

    const fetchPromise = fetchFn(url, {
      method,
      credentials: 'include',
      headers: requestHeaders(method, body, accessToken, options),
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

  function requestUrl(path: string) {
    if (/^https?:\/\//i.test(path)) return path;

    return `${normalizedBase}${path.startsWith('/') ? '' : '/'}${path}`;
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
      refreshPromise = withTimeout(refreshAccessToken(), {
        timeoutMs: refreshTimeoutMs,
      }).finally(() => {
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

  async function requestResponse(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    body?: unknown,
    accessTokenOverride?: string | null,
    hasRetried = false,
    options: RequestOptions = {},
  ): Promise<Response> {
    const accessToken = accessTokenOverride ?? (await accessTokenForRequest());
    const res = await fetchResponse(method, path, body, accessToken, options);

    if (res.status === 401 && refreshAccessToken && !hasRetried) {
      const newAccessToken = await refreshAccessTokenOrFail();

      if (newAccessToken) {
        return requestResponse(
          method,
          path,
          body,
          newAccessToken,
          true,
          options,
        );
      }

      onAuthFailed?.();
    }

    if (res.status === 401 && hasRetried) {
      onAuthFailed?.();
    }

    return res;
  }

  async function request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    body?: unknown,
    accessTokenOverride?: string | null,
    hasRetried = false,
    options: RequestOptions = {},
  ): Promise<T> {
    const res = await requestResponse(
      method,
      path,
      body,
      accessTokenOverride,
      hasRetried,
      options,
    );

    return parseResponse<T>(res);
  }

  async function requestBlob(
    path: string,
    options: RequestOptions = {},
  ): Promise<Blob> {
    const res = await requestResponse(
      'GET',
      path,
      undefined,
      undefined,
      false,
      {
        ...options,
        accept: options.accept ?? 'application/octet-stream',
      },
    );

    if (!res.ok) {
      await parseResponse<never>(res);
    }

    return res.blob();
  }

  return {
    get<T>(path: string, options?: RequestOptions): Promise<T> {
      return request<T>('GET', path, undefined, undefined, false, options);
    },

    getBlob(path: string, options?: RequestOptions): Promise<Blob> {
      return requestBlob(path, options);
    },

    post<T>(
      path: string,
      body?: unknown,
      options?: RequestOptions,
    ): Promise<T> {
      return request<T>('POST', path, body, undefined, false, options);
    },

    put<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T> {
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
      onTimeout?.();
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
  options: RequestOptions = {},
): HeadersInit {
  return {
    Accept: options.accept ?? 'application/json',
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

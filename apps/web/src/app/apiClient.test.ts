import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createApiClient,
  isApiError,
  submitGameScore,
  type ApiError,
} from '@forum/shared';
import { toUiError } from '../helpers/errors';

function jsonResponse(body: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
}

function blobResponse(body = 'archive', init?: ResponseInit) {
  const status = init?.status ?? 200;
  const blob = {
    size: body.length,
    type: 'application/octet-stream',
    text: vi.fn().mockResolvedValue(body),
  } as unknown as Blob;

  return {
    ok: status >= 200 && status < 300,
    status,
    blob: vi.fn().mockResolvedValue(blob),
  } as unknown as Response;
}

describe('createApiClient', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('sends Authorization header when token exists', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse({ ok: true }));

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      getAccessToken: () => 'token-123',
    });

    await client.get('/categories');

    expect(fetchFn).toHaveBeenCalledWith(
      '/api/categories',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer token-123',
        }),
      }),
    );
  });

  it('refreshes before sending a request when the token needs refresh', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse({ ok: true }));
    const refreshAccessToken = vi.fn().mockResolvedValue('fresh-token');

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      getAccessToken: () => 'old-token',
      shouldRefreshAccessToken: () => true,
      refreshAccessToken,
    });

    const response = await client.get<{ ok: boolean }>('/me');

    expect(response).toEqual({ ok: true });
    expect(refreshAccessToken).toHaveBeenCalledOnce();
    expect(fetchFn).toHaveBeenCalledWith(
      '/api/me',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer fresh-token',
        }),
      }),
    );
  });

  it('refreshes on 401, retries once, and returns retried response', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        jsonResponse(
          {
            error: {
              code: 'unauthorized',
              message: 'Unauthorized',
              details: {},
            },
          },
          { status: 401 },
        ),
      )
      .mockResolvedValueOnce(jsonResponse({ ok: true }));

    const refreshAccessToken = vi.fn().mockResolvedValue('fresh-token');

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      getAccessToken: () => 'expired-token',
      refreshAccessToken,
    });

    const response = await client.get<{ ok: boolean }>('/categories');

    expect(response).toEqual({ ok: true });
    expect(refreshAccessToken).toHaveBeenCalledOnce();
    expect(fetchFn).toHaveBeenNthCalledWith(
      2,
      '/api/categories',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer fresh-token',
        }),
      }),
    );
  });

  it('does not retry more than once', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        jsonResponse(
          {
            error: {
              code: 'unauthorized',
              message: 'Unauthorized',
              details: {},
            },
          },
          { status: 401 },
        ),
      )
      .mockResolvedValueOnce(
        jsonResponse(
          {
            error: {
              code: 'unauthorized',
              message: 'Still unauthorized',
              details: {},
            },
          },
          { status: 401 },
        ),
      );

    const refreshAccessToken = vi.fn().mockResolvedValue('fresh-token');
    const onAuthFailed = vi.fn();

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      getAccessToken: () => 'expired-token',
      refreshAccessToken,
      onAuthFailed,
    });

    await expect(client.get('/categories')).rejects.toEqual<ApiError>({
      error: {
        code: 'unauthorized',
        message: 'Still unauthorized',
        details: {},
      },
    });
    expect(refreshAccessToken).toHaveBeenCalledOnce();
    expect(onAuthFailed).toHaveBeenCalledOnce();
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  it('calls onAuthFailed and throws when refresh fails', async () => {
    const refreshError = {
      error: {
        code: 'unauthorized',
        message: 'Refresh failed',
        details: {},
      },
    } satisfies ApiError;
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(
      jsonResponse(
        {
          error: {
            code: 'unauthorized',
            message: 'Unauthorized',
            details: {},
          },
        },
        { status: 401 },
      ),
    );
    const refreshAccessToken = vi.fn().mockRejectedValue(refreshError);
    const onAuthFailed = vi.fn();
    const onApiError = vi.fn();

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      refreshAccessToken,
      onAuthFailed,
      onApiError,
    });

    await expect(client.get('/categories')).rejects.toEqual(refreshError);
    expect(onAuthFailed).toHaveBeenCalledOnce();
    expect(onApiError).not.toHaveBeenCalled();
  });

  it('only runs one refresh for multiple parallel preflight refreshes', async () => {
    let resolveRefresh: ((token: string | null) => void) | undefined;
    const fetchFn = vi.fn<typeof fetch>().mockImplementation((input, init) => {
      const authHeader = new Headers(init?.headers).get('Authorization');

      return Promise.resolve(
        jsonResponse({
          url: String(input),
          authHeader,
        }),
      );
    });
    const refreshAccessToken = vi.fn().mockImplementation(
      () =>
        new Promise<string | null>((resolve) => {
          resolveRefresh = resolve;
        }),
    );

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      getAccessToken: () => 'old-token',
      shouldRefreshAccessToken: () => true,
      refreshAccessToken,
    });

    const firstRequest = client.get('/one');
    const secondRequest = client.get('/two');

    expect(refreshAccessToken).toHaveBeenCalledOnce();
    expect(fetchFn).not.toHaveBeenCalled();

    resolveRefresh?.('fresh-token');

    await expect(Promise.all([firstRequest, secondRequest])).resolves.toEqual([
      { url: '/api/one', authHeader: 'Bearer fresh-token' },
      { url: '/api/two', authHeader: 'Bearer fresh-token' },
    ]);
  });

  it('rejects with a timeout error when fetch does not settle', async () => {
    vi.useFakeTimers();

    const events: string[] = [];
    const fetchFn = vi.fn<typeof fetch>().mockImplementation(
      (_input, init) =>
        new Promise<Response>(() => {
          init?.signal?.addEventListener('abort', () => {
            events.push('abort');
          });
        }),
    );

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      requestTimeoutMs: 50,
    });

    const request = client.get('/slow').catch((error: unknown) => {
      events.push('request-rejected');
      throw error;
    });
    const requestExpectation = expect(request).rejects.toEqual<ApiError>({
      error: {
        code: 'request_timeout',
        message: 'Request timed out after 50 milliseconds',
        details: { timeout_ms: 50 },
      },
    });

    await vi.advanceTimersByTimeAsync(0);
    expect(fetchFn).toHaveBeenCalledOnce();

    await vi.advanceTimersByTimeAsync(49);
    expect(fetchFn.mock.calls[0]?.[1]?.signal?.aborted).toBe(false);

    await vi.advanceTimersByTimeAsync(1);

    await requestExpectation;
    expect(fetchFn.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
    expect(events).toEqual(['abort', 'request-rejected']);
  });

  it('clears the deduplicated refresh promise after refresh timeout', async () => {
    vi.useFakeTimers();

    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse({ ok: true }));
    const refreshAccessToken = vi
      .fn<() => Promise<string | null>>()
      .mockReturnValueOnce(new Promise<string | null>(() => undefined))
      .mockResolvedValueOnce('fresh-token');

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      getAccessToken: () => 'old-token',
      shouldRefreshAccessToken: () => true,
      refreshAccessToken,
      refreshTimeoutMs: 50,
    });

    const firstRequest = client.get('/me');
    const firstRequestExpectation = expect(
      firstRequest,
    ).rejects.toEqual<ApiError>({
      error: {
        code: 'request_timeout',
        message: 'Request timed out after 50 milliseconds',
        details: { timeout_ms: 50 },
      },
    });

    await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(50);

    await firstRequestExpectation;

    await expect(client.get<{ ok: boolean }>('/me')).resolves.toEqual({
      ok: true,
    });
    expect(refreshAccessToken).toHaveBeenCalledTimes(2);
    expect(fetchFn).toHaveBeenCalledOnce();
  });

  it('refreshes before an expired Tetris score submit and succeeds', async () => {
    const scoreResponse = {
      score: { id: 1, game_key: 'tetris', score: 1200, created_at: 'now' },
      leaderboard: [],
      personal_best: null,
    };
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse(scoreResponse));
    const refreshAccessToken = vi.fn().mockResolvedValue('fresh-token');

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      getAccessToken: () => 'expired-token',
      shouldRefreshAccessToken: () => true,
      refreshAccessToken,
    });

    await expect(
      submitGameScore(client, 'tetris', { score: { score: 1200 } }),
    ).resolves.toEqual(scoreResponse);

    expect(refreshAccessToken).toHaveBeenCalledOnce();
    expect(fetchFn).toHaveBeenCalledWith(
      '/api/games/tetris/scores',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer fresh-token',
        }),
        body: JSON.stringify({ score: { score: 1200 } }),
      }),
    );
  });

  it('only runs one refresh for multiple parallel 401 responses', async () => {
    let resolveRefresh: ((token: string | null) => void) | undefined;
    let signalRefreshStarted: (() => void) | undefined;
    const refreshStarted = new Promise<void>((resolve) => {
      signalRefreshStarted = resolve;
    });
    let releaseUnauthorizedResponses: (() => void) | undefined;
    const unauthorizedResponsesReleased = new Promise<void>((resolve) => {
      releaseUnauthorizedResponses = resolve;
    });
    let expiredTokenRequestCount = 0;

    const fetchFn = vi
      .fn<typeof fetch>()
      .mockImplementation(async (input, init) => {
        const url = String(input);
        const authHeader = new Headers(init?.headers).get('Authorization');

        if (authHeader === 'Bearer fresh-token') {
          if (url.endsWith('/one')) return jsonResponse({ id: 1 });
          if (url.endsWith('/two')) return jsonResponse({ id: 2 });
        }

        expiredTokenRequestCount += 1;

        if (expiredTokenRequestCount === 2) {
          releaseUnauthorizedResponses?.();
        }

        await unauthorizedResponsesReleased;

        return jsonResponse(
          {
            error: {
              code: 'unauthorized',
              message: 'Unauthorized',
              details: {},
            },
          },
          { status: 401 },
        );
      });

    const refreshAccessToken = vi.fn().mockImplementation(() => {
      signalRefreshStarted?.();

      return new Promise<string | null>((resolve) => {
        resolveRefresh = resolve;
      });
    });

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      getAccessToken: () => 'expired-token',
      refreshAccessToken,
    });

    const firstRequest = client.get<{ id: number }>('/one');
    const secondRequest = client.get<{ id: number }>('/two');

    await unauthorizedResponsesReleased;
    await refreshStarted;

    resolveRefresh?.('fresh-token');

    await expect(Promise.all([firstRequest, secondRequest])).resolves.toEqual([
      { id: 1 },
      { id: 2 },
    ]);
    expect(refreshAccessToken).toHaveBeenCalledOnce();
  });

  it('handles 204 response safely', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(null, { status: 204 }));

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
    });

    await expect(client.delete('/topics/1/posts/2')).resolves.toBeNull();
  });

  it('calls onApiError and preserves the original ApiError', async () => {
    const error = {
      error: {
        code: 'forbidden',
        message: 'You cannot edit this post',
        details: {},
      },
    } satisfies ApiError;
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse(error, { status: 403 }));
    const onApiError = vi.fn().mockRejectedValue(new Error('observer failed'));

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      onApiError,
    });

    await expect(client.patch('/topics/1/posts/2')).rejects.toEqual(error);
    expect(onApiError).toHaveBeenCalledWith(error);
  });

  it('preserves ApiError after successful refresh when retry returns 403', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        jsonResponse(
          {
            error: {
              code: 'unauthorized',
              message: 'Unauthorized',
              details: {},
            },
          },
          { status: 401 },
        ),
      )
      .mockResolvedValueOnce(
        jsonResponse(
          {
            error: {
              code: 'forbidden',
              message: 'You cannot edit this post',
              details: {},
            },
          },
          { status: 403 },
        ),
      );

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      getAccessToken: () => 'expired-token',
      refreshAccessToken: vi.fn().mockResolvedValue('fresh-token'),
    });

    const thrownError = await client
      .patch('/topics/1/posts/2', { post: { body: 'Updated body' } })
      .catch((error: unknown) => error);

    expect(isApiError(thrownError)).toBe(true);
    expect(thrownError).toEqual<ApiError>({
      error: {
        code: 'forbidden',
        message: 'You cannot edit this post',
        details: {},
      },
    });
    expect(toUiError(thrownError)).toMatchObject({
      title: 'Forbidden',
      message: 'You cannot edit this post',
      code: 'forbidden',
    });
  });

  it('getBlob sends GET request with credentials, auth, and default blob accept header', async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(blobResponse());

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      getAccessToken: () => 'token-123',
    });

    const blob = await client.getBlob('/file_packages/token/download');

    expect(blob.size).toBe(7);
    expect(blob.type).toBe('application/octet-stream');
    expect(typeof blob.text).toBe('function');
    await expect(blob.text()).resolves.toBe('archive');
    expect(fetchFn).toHaveBeenCalledWith(
      '/api/file_packages/token/download',
      expect.objectContaining({
        method: 'GET',
        credentials: 'include',
        headers: expect.objectContaining({
          Accept: 'application/octet-stream',
          Authorization: 'Bearer token-123',
        }),
        body: undefined,
      }),
    );
  });

  it('getBlob sends a custom accept header when provided', async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(blobResponse());

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
    });

    await client.getBlob('/file_packages/token/download', {
      accept: 'application/zip',
    });

    expect(fetchFn).toHaveBeenCalledWith(
      '/api/file_packages/token/download',
      expect.objectContaining({
        headers: expect.objectContaining({
          Accept: 'application/zip',
        }),
      }),
    );
  });

  it('getBlob preserves absolute URLs returned by the API', async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(blobResponse());

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
    });

    await client.getBlob('https://files.example.test/file.zip');

    expect(fetchFn).toHaveBeenCalledWith(
      'https://files.example.test/file.zip',
      expect.any(Object),
    );
  });

  it('getBlob respects per-request timeoutMs', async () => {
    vi.useFakeTimers();

    const events: string[] = [];
    const fetchFn = vi.fn<typeof fetch>().mockImplementation(
      (_input, init) =>
        new Promise<Response>(() => {
          init?.signal?.addEventListener('abort', () => {
            events.push('abort');
          });
        }),
    );

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      requestTimeoutMs: 1000,
    });

    const request = client
      .getBlob('/slow.zip', { timeoutMs: 25 })
      .catch((error: unknown) => {
        events.push('request-rejected');
        throw error;
      });
    const requestExpectation = expect(request).rejects.toEqual<ApiError>({
      error: {
        code: 'request_timeout',
        message: 'Request timed out after 25 milliseconds',
        details: { timeout_ms: 25 },
      },
    });

    await vi.advanceTimersByTimeAsync(0);
    expect(fetchFn).toHaveBeenCalledOnce();

    await vi.advanceTimersByTimeAsync(24);
    expect(fetchFn.mock.calls[0]?.[1]?.signal?.aborted).toBe(false);

    await vi.advanceTimersByTimeAsync(1);

    await requestExpectation;
    expect(fetchFn.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
    expect(events).toEqual(['abort', 'request-rejected']);
  });

  it('getBlob refreshes on 401, retries once, and returns retried blob response', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        jsonResponse(
          {
            error: {
              code: 'unauthorized',
              message: 'Unauthorized',
              details: {},
            },
          },
          { status: 401 },
        ),
      )
      .mockResolvedValueOnce(blobResponse('fresh archive'));

    const refreshAccessToken = vi.fn().mockResolvedValue('fresh-token');

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      getAccessToken: () => 'expired-token',
      refreshAccessToken,
    });

    const blob = await client.getBlob('/file_packages/token/download');

    expect(blob.size).toBe(13);
    expect(blob.type).toBe('application/octet-stream');
    expect(typeof blob.text).toBe('function');
    await expect(blob.text()).resolves.toBe('fresh archive');
    expect(refreshAccessToken).toHaveBeenCalledOnce();
    expect(fetchFn).toHaveBeenNthCalledWith(
      2,
      '/api/file_packages/token/download',
      expect.objectContaining({
        headers: expect.objectContaining({
          Accept: 'application/octet-stream',
          Authorization: 'Bearer fresh-token',
        }),
      }),
    );
  });

  it('getBlob calls onAuthFailed and throws when refresh fails', async () => {
    const refreshError = {
      error: {
        code: 'unauthorized',
        message: 'Refresh failed',
        details: {},
      },
    } satisfies ApiError;
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(
      jsonResponse(
        {
          error: {
            code: 'unauthorized',
            message: 'Unauthorized',
            details: {},
          },
        },
        { status: 401 },
      ),
    );
    const refreshAccessToken = vi.fn().mockRejectedValue(refreshError);
    const onAuthFailed = vi.fn();
    const onApiError = vi.fn();

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      refreshAccessToken,
      onAuthFailed,
      onApiError,
    });

    await expect(
      client.getBlob('/file_packages/token/download'),
    ).rejects.toEqual(refreshError);
    expect(onAuthFailed).toHaveBeenCalledOnce();
    expect(onApiError).not.toHaveBeenCalled();
  });

  it('getBlob calls onAuthFailed when the retried request is still 401', async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        jsonResponse(
          {
            error: {
              code: 'unauthorized',
              message: 'Unauthorized',
              details: {},
            },
          },
          { status: 401 },
        ),
      )
      .mockResolvedValueOnce(
        jsonResponse(
          {
            error: {
              code: 'unauthorized',
              message: 'Still unauthorized',
              details: {},
            },
          },
          { status: 401 },
        ),
      );

    const refreshAccessToken = vi.fn().mockResolvedValue('fresh-token');
    const onAuthFailed = vi.fn();

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      getAccessToken: () => 'expired-token',
      refreshAccessToken,
      onAuthFailed,
    });

    await expect(
      client.getBlob('/file_packages/token/download'),
    ).rejects.toEqual<ApiError>({
      error: {
        code: 'unauthorized',
        message: 'Still unauthorized',
        details: {},
      },
    });
    expect(refreshAccessToken).toHaveBeenCalledOnce();
    expect(onAuthFailed).toHaveBeenCalledOnce();
  });

  it('getBlob reuses ApiError parsing and onApiError for non-ok JSON responses', async () => {
    const error = {
      error: {
        code: 'forbidden',
        message: 'You cannot download this package',
        details: {},
      },
    } satisfies ApiError;
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse(error, { status: 403 }));
    const onApiError = vi.fn().mockResolvedValue(undefined);

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      onApiError,
    });

    await expect(
      client.getBlob('/file_packages/token/download'),
    ).rejects.toEqual(error);
    expect(onApiError).toHaveBeenCalledWith(error);
  });
});

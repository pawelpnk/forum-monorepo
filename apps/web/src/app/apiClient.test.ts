import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApiClient, isApiError, type ApiError } from '@forum/shared';
import { toUiError } from '../helpers/errors';

function jsonResponse(body: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
}

describe('createApiClient', () => {
  beforeEach(() => {
    vi.clearAllMocks();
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

    const onUnauthorized = vi.fn().mockResolvedValue('fresh-token');

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      getAccessToken: () => 'expired-token',
      onUnauthorized,
    });

    const response = await client.get<{ ok: boolean }>('/categories');

    expect(response).toEqual({ ok: true });
    expect(onUnauthorized).toHaveBeenCalledOnce();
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

    const onUnauthorized = vi.fn().mockResolvedValue('fresh-token');

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      getAccessToken: () => 'expired-token',
      onUnauthorized,
    });

    await expect(client.get('/categories')).rejects.toEqual<ApiError>({
      error: {
        code: 'unauthorized',
        message: 'Still unauthorized',
        details: {},
      },
    });
    expect(onUnauthorized).toHaveBeenCalledOnce();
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
    const onUnauthorized = vi.fn().mockRejectedValue(refreshError);
    const onAuthFailed = vi.fn();
    const onApiError = vi.fn();

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      onUnauthorized,
      onAuthFailed,
      onApiError,
    });

    await expect(client.get('/categories')).rejects.toEqual(refreshError);
    expect(onAuthFailed).toHaveBeenCalledOnce();
    expect(onApiError).toHaveBeenCalledWith(refreshError);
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

    const onUnauthorized = vi.fn().mockImplementation(() => {
      signalRefreshStarted?.();

      return new Promise<string | null>((resolve) => {
        resolveRefresh = resolve;
      });
    });

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn,
      getAccessToken: () => 'expired-token',
      onUnauthorized,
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
    expect(onUnauthorized).toHaveBeenCalledOnce();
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
      onUnauthorized: vi.fn().mockResolvedValue('fresh-token'),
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
});

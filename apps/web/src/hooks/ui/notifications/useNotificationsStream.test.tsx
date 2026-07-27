import React, { type ReactNode } from 'react';
import { createApiClient } from '@forum/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useNotificationsStream } from './useNotificationsStream';
import { useAuth } from '../../../ui/auth/useAuth';

const getAccessTokenMock = vi.hoisted(() => vi.fn());
const refreshAuthSessionMock = vi.hoisted(() => vi.fn());

vi.mock('../../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  refreshAuthSession: refreshAuthSessionMock,
}));

vi.mock('../../../app/auth/authSession', () => ({
  getAccessToken: getAccessTokenMock,
}));

type FetchMock = typeof fetch;
type UseAuthReturn = ReturnType<typeof useAuth>;

const authUser = {
  id: 1,
  email: 'user@example.com',
  username: 'user',
};

let fetchMock: ReturnType<typeof vi.fn<FetchMock>>;

function createUseAuthMock(
  overrides: Partial<UseAuthReturn> = {},
): UseAuthReturn {
  return {
    user: null,
    status: 'guest',
    setSession: vi.fn(),
    setUser: vi.fn(),
    setStatus: vi.fn(),
    clearSession: vi.fn(),
    ...overrides,
  };
}

function authenticatedUser() {
  vi.mocked(useAuth).mockReturnValue(
    createUseAuthMock({
      status: 'authenticated',
      user: authUser,
    }),
  );
}

function createQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
}

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };
}

function renderStreamHook(queryClient: QueryClient) {
  return renderHook(() => useNotificationsStream(), {
    wrapper: createWrapper(queryClient),
  });
}

function createSseStreamResponse() {
  let canceled = false;
  let closed = false;
  let controller: ReadableStreamDefaultController<Uint8Array> | null = null;
  let resolveReaderReady: (() => void) | null = null;
  const readerReady = new Promise<void>((resolve) => {
    resolveReaderReady = resolve;
  });
  const body = new ReadableStream<Uint8Array>({
    start(nextController) {
      controller = nextController;
    },
    pull() {
      resolveReaderReady?.();
    },
    cancel() {
      canceled = true;
    },
  });

  return {
    response: {
      status: 200,
      ok: true,
      body,
    } as Response,
    waitUntilReading() {
      return readerReady;
    },
    close() {
      if (!controller || canceled || closed) return;

      closed = true;
      controller.close();
    },
  };
}

function jsonResponse(body: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
}

function mockNextStreamResponse() {
  const stream = createSseStreamResponse();
  fetchMock.mockResolvedValueOnce(stream.response);

  return stream;
}

function fetchSignalAt(index: number) {
  return fetchMock.mock.calls[index]?.[1]?.signal;
}

function authorizationHeaderAt(index: number) {
  return new Headers(fetchMock.mock.calls[index]?.[1]?.headers).get(
    'Authorization',
  );
}

function setDocumentVisibilityState(visibilityState: DocumentVisibilityState) {
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    value: visibilityState,
  });
}

describe('useNotificationsStream', () => {
  beforeEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
    cleanup();
    setDocumentVisibilityState('visible');
    fetchMock = vi.fn<FetchMock>();
    vi.stubGlobal('fetch', fetchMock);
    getAccessTokenMock.mockReturnValue('access-token');
    refreshAuthSessionMock.mockResolvedValue(undefined);
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    setDocumentVisibilityState('visible');
    vi.unstubAllGlobals();
  });

  it('does not open a second stream on rerender', async () => {
    const queryClient = createQueryClient();

    mockNextStreamResponse();
    authenticatedUser();

    const { rerender } = renderStreamHook(queryClient);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    rerender();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('aborts the active stream on cleanup', async () => {
    const queryClient = createQueryClient();

    mockNextStreamResponse();
    authenticatedUser();

    const { unmount } = renderStreamHook(queryClient);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    const signal = fetchSignalAt(0);

    unmount();

    expect(signal?.aborted).toBe(true);
  });

  it('clears a pending reconnect timer on cleanup', async () => {
    vi.useFakeTimers();

    const queryClient = createQueryClient();
    const firstStream = mockNextStreamResponse();

    mockNextStreamResponse();
    authenticatedUser();

    const { unmount } = renderStreamHook(queryClient);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    await firstStream.waitUntilReading();

    firstStream.close();
    await vi.advanceTimersByTimeAsync(0);

    unmount();
    await vi.advanceTimersByTimeAsync(750);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('does not reconnect an old stream after cleanup and a new stream starts', async () => {
    vi.useFakeTimers();

    const queryClient = createQueryClient();
    const firstStream = mockNextStreamResponse();

    mockNextStreamResponse();
    authenticatedUser();

    const firstRender = renderStreamHook(queryClient);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    await firstStream.waitUntilReading();

    firstRender.unmount();
    renderStreamHook(queryClient);

    expect(fetchMock).toHaveBeenCalledTimes(2);

    firstStream.close();
    await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(750);

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('does not overlap streams during 401 refresh reconnect', async () => {
    let resolveRefresh: (() => void) | undefined;
    const secondStream = createSseStreamResponse();

    refreshAuthSessionMock.mockReturnValue(
      new Promise<void>((resolve) => {
        resolveRefresh = resolve;
      }),
    );
    fetchMock
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(secondStream.response);
    authenticatedUser();

    renderStreamHook(createQueryClient());

    await waitFor(() => {
      expect(refreshAuthSessionMock).toHaveBeenCalledOnce();
    });

    const firstSignal = fetchSignalAt(0);

    expect(firstSignal?.aborted).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    resolveRefresh?.();

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });
    expect(firstSignal?.aborted).toBe(true);
    expect(fetchSignalAt(1)?.aborted).toBe(false);
  });

  it('reconnects with the latest token when stream 401 follows another refresh', async () => {
    let resolveUnauthorizedResponse: (() => void) | undefined;
    const secondStream = createSseStreamResponse();

    getAccessTokenMock.mockReturnValue('expired-token');
    fetchMock
      .mockReturnValueOnce(
        new Promise<Response>((resolve) => {
          resolveUnauthorizedResponse = () => {
            resolve(new Response(null, { status: 401 }));
          };
        }),
      )
      .mockResolvedValueOnce(secondStream.response);
    authenticatedUser();

    renderStreamHook(createQueryClient());

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    getAccessTokenMock.mockReturnValue('fresh-token');
    resolveUnauthorizedResponse?.();

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    expect(refreshAuthSessionMock).not.toHaveBeenCalled();
    expect(authorizationHeaderAt(0)).toBe('Bearer expired-token');
    expect(authorizationHeaderAt(1)).toBe('Bearer fresh-token');
    expect(fetchSignalAt(0)?.aborted).toBe(true);
    expect(fetchSignalAt(1)?.aborted).toBe(false);
  });

  it('does not abort lounge post requests while reconnecting the stream', async () => {
    vi.useFakeTimers();

    let loungeSignal: AbortSignal | undefined;
    let resolveLoungeResponse: (() => void) | undefined;
    const firstStream = createSseStreamResponse();
    const secondStream = createSseStreamResponse();

    fetchMock.mockImplementation((input, init) => {
      const url = String(input);

      if (url.startsWith('/api/notifications/stream')) {
        if (fetchMock.mock.calls.length === 1) {
          return Promise.resolve(firstStream.response);
        }

        return Promise.resolve(secondStream.response);
      }

      if (url === '/api/lounge_posts') {
        loungeSignal = init?.signal ?? undefined;

        return new Promise<Response>((resolve) => {
          resolveLoungeResponse = () => {
            resolve(jsonResponse({ lounge_posts: [] }));
          };
        });
      }

      return Promise.reject(new Error(`Unexpected request: ${url}`));
    });
    authenticatedUser();

    renderStreamHook(createQueryClient());

    expect(fetchMock).toHaveBeenCalledTimes(1);
    await firstStream.waitUntilReading();

    const client = createApiClient({
      baseUrl: '/api',
      fetchFn: fetch,
    });
    const loungeRequest = client.get('/lounge_posts');

    await vi.advanceTimersByTimeAsync(0);

    expect(loungeSignal).toBeDefined();
    expect(loungeSignal?.aborted).toBe(false);

    firstStream.close();
    await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(750);

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(loungeSignal?.aborted).toBe(false);

    resolveLoungeResponse?.();

    await expect(loungeRequest).resolves.toEqual({ lounge_posts: [] });
    expect(loungeSignal?.aborted).toBe(false);
  });
});

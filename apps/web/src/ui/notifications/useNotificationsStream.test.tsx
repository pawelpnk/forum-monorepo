import React, { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  cleanup,
  renderHook,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useNotificationsStream } from './useNotificationsStream';
import { useAuth } from '../auth/useAuth';

const getAccessTokenMock = vi.hoisted(() => vi.fn());
const refreshAuthSessionMock = vi.hoisted(() => vi.fn());

vi.mock('../auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../app/api', () => ({
  refreshAuthSession: refreshAuthSessionMock,
}));

vi.mock('../../app/auth/authSession', () => ({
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

function mockNextStreamResponse() {
  const stream = createSseStreamResponse();
  fetchMock.mockResolvedValueOnce(stream.response);

  return stream;
}

function fetchSignalAt(index: number) {
  return fetchMock.mock.calls[index]?.[1]?.signal;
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
});

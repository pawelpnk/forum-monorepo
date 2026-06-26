import React from 'react';
import {
  type InfiniteData,
  QueryClient,
  QueryClientProvider,
  useQuery,
} from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  Notification,
  NotificationStreamEvent,
  NotificationsResponse,
  UnreadCountResponse,
} from '@forum/shared';
import { NotificationsStreamProvider } from './NotificationsStreamProvider';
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

type UseAuthReturn = ReturnType<typeof useAuth>;
type FetchMock = typeof fetch;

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

function buildNotification(
  overrides: Partial<Notification> = {},
): Notification {
  return {
    id: 4,
    kind: 'mention',
    read_at: null,
    created_at: '2026-05-03T10:00:00.000Z',
    metadata: {
      topic_id: 7,
      post_id: 8,
      excerpt: 'Hi there',
      actor_username: 'alice',
    },
    notifiable_type: 'Post',
    notifiable_id: 8,
    actor: {
      id: 2,
      username: 'alice',
    },
    ...overrides,
  };
}

function createQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
}

function createSseStreamResponse() {
  const encoder = new TextEncoder();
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
  });

  function streamController() {
    if (!controller) {
      throw new Error('SSE stream controller is unavailable');
    }

    return controller;
  }

  return {
    response: {
      status: 200,
      ok: true,
      body,
    } as Response,
    waitUntilReading() {
      return readerReady;
    },
    emit(eventName: string, payload: unknown) {
      const chunk = [
        `event: ${eventName}`,
        `data: ${JSON.stringify(payload)}`,
        '',
      ].join('\n');

      streamController().enqueue(encoder.encode(`${chunk}\n`));
    },
    close() {
      streamController().close();
    },
  };
}

function mockNextStreamResponse() {
  const stream = createSseStreamResponse();
  fetchMock.mockResolvedValueOnce(stream.response);

  return stream;
}

function authenticatedUser() {
  vi.mocked(useAuth).mockReturnValue(
    createUseAuthMock({
      status: 'authenticated',
      user: authUser,
    }),
  );
}

function renderProvider(queryClient: QueryClient) {
  return render(
    <QueryClientProvider client={queryClient}>
      <NotificationsStreamProvider>
        <div>child</div>
      </NotificationsStreamProvider>
    </QueryClientProvider>,
  );
}

function renderProviderWithProbe(queryClient: QueryClient) {
  return render(
    <QueryClientProvider client={queryClient}>
      <NotificationsStreamProvider>
        <NotificationCacheProbe />
      </NotificationsStreamProvider>
    </QueryClientProvider>,
  );
}

function NotificationCacheProbe() {
  const unreadCount = useQuery<UnreadCountResponse>({
    queryKey: ['notificationUnreadCount'],
    queryFn: async () => ({ unread_count: 0 }),
    enabled: false,
  });
  const notifications = useQuery<NotificationsResponse>({
    queryKey: ['notifications', 10],
    queryFn: async () => ({
      notifications: [],
      pagination: { next_cursor: null, has_more: false },
    }),
    enabled: false,
  });

  return (
    <div>
      <span>Unread: {unreadCount.data?.unread_count ?? 0}</span>
      <span>
        Notifications: {notifications.data?.notifications.length ?? 0}
      </span>
    </div>
  );
}

function notificationCreatedPayload(
  notification: Notification,
  unreadCount: number,
): NotificationStreamEvent {
  return {
    type: 'notification.created',
    notification,
    unread_count: unreadCount,
  };
}

function fetchSignalAt(index: number) {
  return fetchMock.mock.calls[index]?.[1]?.signal;
}

function streamUrlAt(index: number) {
  return fetchMock.mock.calls[index]?.[0];
}

function authorizationHeaderAt(index: number) {
  const headers = fetchMock.mock.calls[index]?.[1]?.headers;
  if (!isRecord(headers)) return null;

  return headers.Authorization;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function setDocumentVisibilityState(visibilityState: DocumentVisibilityState) {
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    value: visibilityState,
  });
}

describe('NotificationsStreamProvider', () => {
  beforeEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
    setDocumentVisibilityState('visible');
    fetchMock = vi.fn<FetchMock>();
    vi.stubGlobal('fetch', fetchMock);
    getAccessTokenMock.mockReturnValue('access-token');
    refreshAuthSessionMock.mockResolvedValue(undefined);
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
  });

  afterEach(() => {
    vi.useRealTimers();
    setDocumentVisibilityState('visible');
    vi.unstubAllGlobals();
  });

  it('opens one stream after login', async () => {
    const queryClient = createQueryClient();

    mockNextStreamResponse();
    authenticatedUser();

    renderProvider(queryClient);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    expect(fetchMock).toHaveBeenCalledWith(expect.any(String), {
      cache: 'no-store',
      headers: { Authorization: 'Bearer access-token' },
      signal: expect.any(AbortSignal),
    });
    expect(streamUrlAt(0)).toEqual(
      expect.stringMatching(/^\/api\/notifications\/stream\?t=\d+$/),
    );
  });

  it('does not open a second stream on rerender', async () => {
    const queryClient = createQueryClient();

    mockNextStreamResponse();
    authenticatedUser();

    const { rerender } = renderProvider(queryClient);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    rerender(
      <QueryClientProvider client={queryClient}>
        <NotificationsStreamProvider>
          <div>child</div>
        </NotificationsStreamProvider>
      </QueryClientProvider>,
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('does not open multiple streams when multiple providers are mounted', async () => {
    const queryClient = createQueryClient();

    mockNextStreamResponse();
    authenticatedUser();

    render(
      <QueryClientProvider client={queryClient}>
        <NotificationsStreamProvider>
          <NotificationsStreamProvider>
            <div>child</div>
          </NotificationsStreamProvider>
        </NotificationsStreamProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
  });

  it('does not open a second stream after cache updates', async () => {
    const queryClient = createQueryClient();
    const stream = mockNextStreamResponse();

    queryClient.setQueryData(['notificationUnreadCount'], { unread_count: 0 });
    queryClient.setQueryData(['notifications', 10], {
      notifications: [],
      pagination: { next_cursor: null, has_more: false },
    });
    authenticatedUser();

    renderProviderWithProbe(queryClient);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    await stream.waitUntilReading();

    stream.emit(
      'notification.created',
      notificationCreatedPayload(buildNotification({ id: 21 }), 1),
    );

    await waitFor(() => {
      expect(screen.getByText('Unread: 1')).toBeInTheDocument();
    });
    expect(screen.getByText('Notifications: 1')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('uses restored access token in the Authorization header', async () => {
    const queryClient = createQueryClient();

    getAccessTokenMock.mockReturnValue('restored-token');
    mockNextStreamResponse();
    authenticatedUser();

    renderProvider(queryClient);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    expect(authorizationHeaderAt(0)).toBe('Bearer restored-token');
  });

  it('starts the stream after login', async () => {
    const queryClient = createQueryClient();

    mockNextStreamResponse();

    const { rerender } = renderProvider(queryClient);

    expect(fetchMock).not.toHaveBeenCalled();

    authenticatedUser();

    rerender(
      <QueryClientProvider client={queryClient}>
        <NotificationsStreamProvider>
          <div>child</div>
        </NotificationsStreamProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
  });

  it('does not start a stream while auth is bootstrapping', () => {
    const queryClient = createQueryClient();

    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({ status: 'bootstrapping' }),
    );

    renderProvider(queryClient);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('does not start a stream without an access token', () => {
    const queryClient = createQueryClient();

    getAccessTokenMock.mockReturnValue(null);
    authenticatedUser();

    renderProvider(queryClient);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('uses the latest access token when reconnecting after token changes', async () => {
    vi.useFakeTimers();

    const queryClient = createQueryClient();

    getAccessTokenMock.mockReturnValue('first-token');
    const firstStream = mockNextStreamResponse();
    mockNextStreamResponse();
    authenticatedUser();

    const { rerender } = renderProvider(queryClient);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    await firstStream.waitUntilReading();

    getAccessTokenMock.mockReturnValue('second-token');

    rerender(
      <QueryClientProvider client={queryClient}>
        <NotificationsStreamProvider>
          <div>child</div>
        </NotificationsStreamProvider>
      </QueryClientProvider>,
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);

    firstStream.close();
    await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(750);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(authorizationHeaderAt(1)).toBe('Bearer second-token');
  });

  it('closes stream on logout', async () => {
    const queryClient = createQueryClient();

    mockNextStreamResponse();
    authenticatedUser();

    const { rerender } = renderProvider(queryClient);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    const signal = fetchSignalAt(0);

    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());

    rerender(
      <QueryClientProvider client={queryClient}>
        <NotificationsStreamProvider>
          <div>child</div>
        </NotificationsStreamProvider>
      </QueryClientProvider>,
    );

    expect(signal?.aborted).toBe(true);
  });

  it('closes stream on unmount', async () => {
    const queryClient = createQueryClient();

    mockNextStreamResponse();
    authenticatedUser();

    const { unmount } = renderProvider(queryClient);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    const signal = fetchSignalAt(0);

    unmount();

    expect(signal?.aborted).toBe(true);
  });

  it('refreshes auth once after a 401 response', async () => {
    vi.useFakeTimers();

    const queryClient = createQueryClient();

    getAccessTokenMock.mockReturnValue('expired-token');
    refreshAuthSessionMock.mockImplementation(async () => {
      getAccessTokenMock.mockReturnValue('fresh-token');
    });
    fetchMock
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(createSseStreamResponse().response);
    authenticatedUser();

    renderProvider(queryClient);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(0);

    expect(refreshAuthSessionMock).toHaveBeenCalledOnce();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('does not schedule error reconnects after a 401 response', async () => {
    vi.useFakeTimers();

    const queryClient = createQueryClient();

    refreshAuthSessionMock.mockRejectedValue(new Error('refresh failed'));
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 401 }));
    authenticatedUser();

    renderProvider(queryClient);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(60_000);

    expect(refreshAuthSessionMock).toHaveBeenCalledOnce();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('reconnects with the latest access token after refresh succeeds', async () => {
    vi.useFakeTimers();

    const queryClient = createQueryClient();

    getAccessTokenMock.mockReturnValue('expired-token');
    refreshAuthSessionMock.mockImplementation(async () => {
      getAccessTokenMock.mockReturnValue('fresh-token');
    });
    fetchMock
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(createSseStreamResponse().response);
    authenticatedUser();

    renderProvider(queryClient);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(0);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(authorizationHeaderAt(0)).toBe('Bearer expired-token');
    expect(authorizationHeaderAt(1)).toBe('Bearer fresh-token');
  });

  it('stops after refresh fails for a 401 response', async () => {
    vi.useFakeTimers();

    const queryClient = createQueryClient();

    refreshAuthSessionMock.mockRejectedValue(new Error('refresh failed'));
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 401 }));
    authenticatedUser();

    renderProvider(queryClient);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(0);

    expect(fetchSignalAt(0)?.aborted).toBe(true);

    await vi.advanceTimersByTimeAsync(60_000);

    expect(refreshAuthSessionMock).toHaveBeenCalledOnce();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('does not keep refreshing when the refreshed stream is still unauthorized', async () => {
    vi.useFakeTimers();

    const queryClient = createQueryClient();

    getAccessTokenMock.mockReturnValue('expired-token');
    refreshAuthSessionMock.mockImplementation(async () => {
      getAccessTokenMock.mockReturnValue('fresh-token');
    });
    fetchMock
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(new Response(null, { status: 401 }));
    authenticatedUser();

    renderProvider(queryClient);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(0);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(refreshAuthSessionMock).toHaveBeenCalledOnce();

    await vi.advanceTimersByTimeAsync(60_000);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(refreshAuthSessionMock).toHaveBeenCalledOnce();
  });

  it('does not create duplicate streams after refresh reconnects', async () => {
    let resolveRefresh: (() => void) | undefined;
    const queryClient = createQueryClient();

    getAccessTokenMock.mockReturnValue('expired-token');
    refreshAuthSessionMock.mockReturnValue(
      new Promise<void>((resolve) => {
        resolveRefresh = resolve;
      }),
    );
    fetchMock
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(createSseStreamResponse().response);
    authenticatedUser();

    const { rerender } = renderProvider(queryClient);

    await waitFor(() => {
      expect(refreshAuthSessionMock).toHaveBeenCalledOnce();
    });

    document.dispatchEvent(new Event('visibilitychange'));
    expect(fetchMock).toHaveBeenCalledTimes(1);

    getAccessTokenMock.mockReturnValue('fresh-token');
    resolveRefresh?.();

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    rerender(
      <QueryClientProvider client={queryClient}>
        <NotificationsStreamProvider>
          <div>child</div>
        </NotificationsStreamProvider>
      </QueryClientProvider>,
    );

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('reconnects quickly after the backend closes the stream normally', async () => {
    vi.useFakeTimers();

    const queryClient = createQueryClient();
    const firstStream = mockNextStreamResponse();

    mockNextStreamResponse();
    authenticatedUser();

    renderProvider(queryClient);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    await firstStream.waitUntilReading();

    firstStream.close();
    await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(749);

    expect(fetchMock).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1);

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('reconnects with exponential backoff after stream errors', async () => {
    vi.useFakeTimers();

    const queryClient = createQueryClient();

    fetchMock
      .mockRejectedValueOnce(new Error('stream failed'))
      .mockRejectedValueOnce(new Error('stream failed again'))
      .mockResolvedValueOnce(createSseStreamResponse().response);
    authenticatedUser();

    renderProvider(queryClient);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(999);

    expect(fetchMock).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(1999);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    await vi.advanceTimersByTimeAsync(1);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('closes the stream while the tab is hidden', async () => {
    const queryClient = createQueryClient();

    mockNextStreamResponse();
    authenticatedUser();

    renderProvider(queryClient);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    const signal = fetchSignalAt(0);

    setDocumentVisibilityState('hidden');
    document.dispatchEvent(new Event('visibilitychange'));

    expect(signal?.aborted).toBe(true);
  });

  it('opens exactly one fresh stream when the tab becomes visible again', async () => {
    const queryClient = createQueryClient();

    mockNextStreamResponse();
    mockNextStreamResponse();
    authenticatedUser();

    renderProvider(queryClient);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    const firstSignal = fetchSignalAt(0);

    setDocumentVisibilityState('hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    setDocumentVisibilityState('visible');
    document.dispatchEvent(new Event('visibilitychange'));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });
    expect(firstSignal?.aborted).toBe(true);
  });

  it('closes the stream on pagehide', async () => {
    const queryClient = createQueryClient();

    mockNextStreamResponse();
    authenticatedUser();

    renderProvider(queryClient);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    const signal = fetchSignalAt(0);

    window.dispatchEvent(new Event('pagehide'));

    expect(signal?.aborted).toBe(true);
  });

  it('updates unread count and keeps notification caches newest-first on notification.created', async () => {
    const queryClient = createQueryClient();
    const stream = mockNextStreamResponse();
    const newestNotification = buildNotification({
      id: 12,
      created_at: '2026-05-03T10:10:00.000Z',
    });
    const oldestNotification = buildNotification({
      id: 1,
      created_at: '2026-05-03T10:00:00.000Z',
    });
    const incomingNotification = buildNotification({
      id: 9,
      created_at: '2026-05-03T10:05:00.000Z',
    });
    const notificationsResponse: NotificationsResponse = {
      notifications: [newestNotification, oldestNotification],
      pagination: {
        next_cursor: oldestNotification.id,
        has_more: false,
      },
    };
    const infiniteNotificationsResponse: InfiniteData<NotificationsResponse> = {
      pages: [notificationsResponse],
      pageParams: [null],
    };

    queryClient.setQueryData(['notificationUnreadCount'], { unread_count: 1 });
    queryClient.setQueryData(['notifications', 10], notificationsResponse);
    queryClient.setQueryData(['notifications', 5], notificationsResponse);
    queryClient.setQueryData(
      ['notificationsInfinite'],
      infiniteNotificationsResponse,
    );
    authenticatedUser();

    renderProvider(queryClient);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    await stream.waitUntilReading();

    stream.emit(
      'notification.created',
      notificationCreatedPayload(incomingNotification, 2),
    );

    await waitFor(() => {
      expect(queryClient.getQueryData(['notificationUnreadCount'])).toEqual({
        unread_count: 2,
      });
    });
    expect(queryClient.getQueryData(['notifications', 10])).toEqual({
      notifications: [
        newestNotification,
        incomingNotification,
        oldestNotification,
      ],
      pagination: {
        next_cursor: oldestNotification.id,
        has_more: false,
      },
    });
    expect(queryClient.getQueryData(['notifications', 5])).toEqual({
      notifications: [
        newestNotification,
        incomingNotification,
        oldestNotification,
      ],
      pagination: {
        next_cursor: oldestNotification.id,
        has_more: false,
      },
    });
    expect(
      queryClient.getQueryData<InfiniteData<NotificationsResponse>>([
        'notificationsInfinite',
      ]),
    ).toEqual({
      pages: [
        {
          notifications: [
            newestNotification,
            incomingNotification,
            oldestNotification,
          ],
          pagination: {
            next_cursor: oldestNotification.id,
            has_more: false,
          },
        },
      ],
      pageParams: [null],
    });
  });

  it('does not duplicate a notification already in cache', async () => {
    const queryClient = createQueryClient();
    const stream = mockNextStreamResponse();
    const notification = buildNotification({ id: 6 });

    queryClient.setQueryData(['notifications', 10], {
      notifications: [notification],
      pagination: {
        next_cursor: notification.id,
        has_more: false,
      },
    });
    authenticatedUser();

    renderProvider(queryClient);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    await stream.waitUntilReading();

    stream.emit(
      'notification.created',
      notificationCreatedPayload(notification, 1),
    );

    await waitFor(() => {
      expect(queryClient.getQueryData(['notifications', 10])).toEqual({
        notifications: [notification],
        pagination: {
          next_cursor: notification.id,
          has_more: false,
        },
      });
    });
  });

  it('invalidates admin reports for report notifications', async () => {
    const queryClient = createQueryClient();
    const stream = mockNextStreamResponse();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');
    const notification = buildNotification({
      kind: 'content_report',
      metadata: {
        report_id: 11,
        reportable_type: 'Post',
        reportable_id: 8,
        target_type: 'admin_report',
      },
      notifiable_type: 'ContentReport',
      notifiable_id: 11,
    });

    authenticatedUser();

    renderProvider(queryClient);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    await stream.waitUntilReading();

    stream.emit(
      'notification.created',
      notificationCreatedPayload(notification, 1),
    );

    await waitFor(() => {
      expect(invalidateQueriesSpy).toHaveBeenCalledWith({
        queryKey: ['admin', 'reports'],
      });
    });
    expect(
      queryClient.getQueryData(['notificationUnreadCount']),
    ).toBeUndefined();
  });

  it('keeps message notifications out of the regular notifications cache', async () => {
    const queryClient = createQueryClient();
    const stream = mockNextStreamResponse();
    const notification = buildNotification({
      kind: 'message',
      metadata: {
        conversation_id: 5,
        target_type: 'conversation',
      },
      notifiable_type: 'Message',
      notifiable_id: 12,
    });

    authenticatedUser();

    renderProvider(queryClient);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    await stream.waitUntilReading();

    stream.emit(
      'notification.created',
      notificationCreatedPayload(notification, 1),
    );

    await waitFor(() => {
      expect(
        queryClient.getQueryData(['notificationUnreadCount']),
      ).toBeUndefined();
    });
    expect(queryClient.getQueryData(['notifications', 10])).toBeUndefined();
  });
});

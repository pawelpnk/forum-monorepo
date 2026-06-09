import type { ReactNode } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Notification } from '@forum/shared';
import { NotificationBell } from './NotificationBell';
import { useNotifications } from '../../hooks/queries/notifications/useNotifications';
import { useNotificationUnreadCount } from '../../hooks/queries/notifications/useNotificationUnreadCount';
import { useMarkNotificationRead } from '../../hooks/queries/notifications/useMarkNotificationRead';
import { useMarkAllNotificationsRead } from '../../hooks/queries/notifications/useMarkAllNotificationsRead';
import { useAuth } from '../auth/useAuth';

const navigateMock = vi.fn();
const markReadMutateAsyncMock = vi.fn();
const markAllMutateMock = vi.fn();

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => navigateMock,
  Link: ({
    children,
    to,
    params,
  }: {
    children: ReactNode;
    to: string;
    params?: { username: string };
  }) => (
    <a href={params?.username ? `/users/${params.username}` : to}>{children}</a>
  ),
}));

vi.mock('../../hooks/queries/notifications/useNotifications', () => ({
  useNotifications: vi.fn(),
}));

vi.mock('../../hooks/queries/notifications/useNotificationUnreadCount', () => ({
  useNotificationUnreadCount: vi.fn(),
}));

vi.mock('../../hooks/queries/notifications/useMarkNotificationRead', () => ({
  useMarkNotificationRead: vi.fn(),
}));

vi.mock(
  '../../hooks/queries/notifications/useMarkAllNotificationsRead',
  () => ({
    useMarkAllNotificationsRead: vi.fn(),
  }),
);

vi.mock('../auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

type UseNotificationsReturn = ReturnType<typeof useNotifications>;
type UseNotificationUnreadCountReturn = ReturnType<
  typeof useNotificationUnreadCount
>;
type UseMarkNotificationReadReturn = ReturnType<typeof useMarkNotificationRead>;
type UseMarkAllNotificationsReadReturn = ReturnType<
  typeof useMarkAllNotificationsRead
>;
type NotificationsData = NonNullable<UseNotificationsReturn['data']>;
type NotificationsMockData = Omit<NotificationsData, 'pagination'> & {
  pagination?: NotificationsData['pagination'];
};
type UseNotificationsMockOverrides = Partial<
  Omit<UseNotificationsReturn, 'data' | 'promise'>
> & {
  data?: NotificationsMockData;
};

function createPagination(
  notifications: NotificationsData['notifications'],
  overrides: Partial<NotificationsData['pagination']> = {},
): NotificationsData['pagination'] {
  return {
    next_cursor: notifications.at(-1)?.id ?? null,
    has_more: false,
    ...overrides,
  };
}

function buildNotification(
  overrides: Partial<Notification> = {},
): Notification {
  return {
    id: 1,
    kind: 'mention',
    read_at: null,
    created_at: '2026-05-03T10:00:00.000Z',
    metadata: {
      topic_id: 7,
      post_id: 9,
      excerpt: 'Hello there',
      actor_username: 'alice',
    },
    notifiable_type: 'Post',
    notifiable_id: 9,
    actor: {
      id: 2,
      username: 'alice',
    },
    ...overrides,
  };
}

function createUseNotificationsMock(
  overrides: UseNotificationsMockOverrides = {},
): UseNotificationsReturn {
  const notifications = overrides.data?.notifications ?? [];
  const data = overrides.data
    ? {
        ...overrides.data,
        pagination:
          overrides.data.pagination ?? createPagination(notifications),
      }
    : {
        notifications: [],
        pagination: createPagination([]),
      };

  return {
    error: null,
    isLoading: false,
    isSuccess: true,
    isError: false,
    isPending: false,
    fetchStatus: 'idle',
    status: 'success',
    refetch: vi.fn(),
    dataUpdatedAt: 0,
    errorUpdatedAt: 0,
    failureCount: 0,
    failureReason: null,
    errorUpdateCount: 0,
    isFetched: true,
    isFetchedAfterMount: true,
    isFetching: false,
    isInitialLoading: false,
    isLoadingError: false,
    isPaused: false,
    isPlaceholderData: false,
    isRefetchError: false,
    isRefetching: false,
    isStale: false,
    isEnabled: true,
    remove: vi.fn(),
    ...overrides,
    data,
    promise: Promise.resolve(data),
  } as UseNotificationsReturn;
}

function createUseNotificationUnreadCountMock(
  overrides: Partial<UseNotificationUnreadCountReturn> = {},
): UseNotificationUnreadCountReturn {
  return {
    error: null,
    isLoading: false,
    isSuccess: true,
    isError: false,
    isPending: false,
    fetchStatus: 'idle',
    status: 'success',
    refetch: vi.fn(),
    dataUpdatedAt: 0,
    errorUpdatedAt: 0,
    failureCount: 0,
    failureReason: null,
    errorUpdateCount: 0,
    isFetched: true,
    isFetchedAfterMount: true,
    isFetching: false,
    isInitialLoading: false,
    isLoadingError: false,
    isPaused: false,
    isPlaceholderData: false,
    isRefetchError: false,
    isRefetching: false,
    isStale: false,
    isEnabled: true,
    remove: vi.fn(),
    data: undefined,
    promise: Promise.resolve({ unread_count: 0 }),
    ...overrides,
  } as UseNotificationUnreadCountReturn;
}

function createUseMarkNotificationReadMock(
  overrides: Partial<UseMarkNotificationReadReturn> = {},
): UseMarkNotificationReadReturn {
  return {
    mutate: vi.fn(),
    mutateAsync: markReadMutateAsyncMock,
    reset: vi.fn(),
    data: undefined,
    error: null,
    variables: undefined,
    isError: false,
    isIdle: true,
    isPaused: false,
    isPending: false,
    isSuccess: false,
    status: 'idle',
    failureCount: 0,
    failureReason: null,
    submittedAt: 0,
    context: undefined,
    ...overrides,
  } as UseMarkNotificationReadReturn;
}

function createUseMarkAllNotificationsReadMock(
  overrides: Partial<UseMarkAllNotificationsReadReturn> = {},
): UseMarkAllNotificationsReadReturn {
  return {
    mutate: markAllMutateMock,
    mutateAsync: vi.fn(),
    reset: vi.fn(),
    data: undefined,
    error: null,
    variables: undefined,
    isError: false,
    isIdle: true,
    isPaused: false,
    isPending: false,
    isSuccess: false,
    status: 'idle',
    failureCount: 0,
    failureReason: null,
    submittedAt: 0,
    context: undefined,
    ...overrides,
  } as UseMarkAllNotificationsReadReturn;
}

describe('NotificationBell', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useAuth).mockReturnValue({
      status: 'authenticated',
      user: {
        id: 1,
        email: 'alice@example.com',
        username: 'alice',
        role: 'member',
      },
      setSession: vi.fn(),
      setUser: vi.fn(),
      setStatus: vi.fn(),
      clearSession: vi.fn(),
    });
    vi.mocked(useNotifications).mockReturnValue(createUseNotificationsMock());
    vi.mocked(useNotificationUnreadCount).mockReturnValue(
      createUseNotificationUnreadCountMock(),
    );
    vi.mocked(useMarkNotificationRead).mockReturnValue(
      createUseMarkNotificationReadMock(),
    );
    vi.mocked(useMarkAllNotificationsRead).mockReturnValue(
      createUseMarkAllNotificationsReadMock(),
    );
  });

  it('displays unread badge count', () => {
    vi.mocked(useNotifications).mockReturnValue(
      createUseNotificationsMock({
        data: {
          notifications: [
            buildNotification({ id: 1 }),
            buildNotification({ id: 2 }),
            buildNotification({ id: 3 }),
          ],
        },
      }),
    );

    render(<NotificationBell />);

    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('uses unread count query for the badge when available', () => {
    vi.mocked(useNotifications).mockReturnValue(createUseNotificationsMock());
    vi.mocked(useNotificationUnreadCount).mockReturnValue(
      createUseNotificationUnreadCountMock({
        data: { unread_count: 4 },
      }),
    );

    render(<NotificationBell />);

    expect(screen.getByText('4')).toBeInTheDocument();
  });

  it('does not enable notification queries while auth is bootstrapping', () => {
    vi.mocked(useAuth).mockReturnValue({
      status: 'bootstrapping',
      user: null,
      setSession: vi.fn(),
      setUser: vi.fn(),
      setStatus: vi.fn(),
      clearSession: vi.fn(),
    });

    render(<NotificationBell />);

    expect(useNotifications).toHaveBeenCalledWith(false, 10);
    expect(useNotificationUnreadCount).toHaveBeenCalledWith(false);
  });

  it('opens dropdown and renders notifications', async () => {
    const user = userEvent.setup();

    vi.mocked(useNotifications).mockReturnValue(
      createUseNotificationsMock({
        data: { notifications: [buildNotification()] },
      }),
    );

    render(<NotificationBell />);

    await user.click(screen.getByRole('button', { name: 'Notifications' }));

    expect(
      screen.getByRole('heading', { name: 'Notifications' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'alice' })).toHaveAttribute(
      'href',
      '/users/alice',
    );
    expect(screen.getByText('mentioned you')).toBeInTheDocument();
    expect(screen.getByText('Hello there')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'View all notifications' }),
    ).toHaveAttribute('href', '/notifications');
  });

  it('shows at most 10 notifications in the dropdown', async () => {
    const user = userEvent.setup();
    const notifications = Array.from({ length: 12 }, (_value, index) =>
      buildNotification({
        id: index + 1,
        metadata: {
          topic_id: 7,
          post_id: index + 1,
          excerpt: `Notification ${index + 1}`,
          actor_username: 'alice',
        },
      }),
    );

    vi.mocked(useNotifications).mockReturnValue(
      createUseNotificationsMock({
        data: { notifications },
      }),
    );

    render(<NotificationBell />);

    await user.click(screen.getByRole('button', { name: 'Notifications' }));

    expect(screen.getAllByRole('button', { name: 'Open' })).toHaveLength(10);
    expect(screen.getByText('Notification 10')).toBeInTheDocument();
    expect(screen.queryByText('Notification 11')).not.toBeInTheDocument();
  });

  it('marks a notification as read and navigates on click', async () => {
    const user = userEvent.setup();
    const notification = buildNotification({
      metadata: {
        topic_id: 7,
        post_id: 9,
        post_page: 2,
        excerpt: 'Hello there',
        actor_username: 'alice',
      },
    });

    markReadMutateAsyncMock.mockResolvedValue({
      notification: { ...notification, read_at: '2026-05-03T10:05:00.000Z' },
      unread_count: 0,
    });

    vi.mocked(useNotifications).mockReturnValue(
      createUseNotificationsMock({
        data: { notifications: [notification] },
      }),
    );

    render(<NotificationBell />);

    await user.click(screen.getByRole('button', { name: 'Notifications' }));
    await user.click(screen.getByRole('button', { name: 'Open' }));

    expect(markReadMutateAsyncMock).toHaveBeenCalledWith(notification.id);
    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith({
        to: '/topics/$topicId/posts',
        params: { topicId: '7' },
        search: { page: 2 },
        hash: 'post-9',
      });
    });
  });

  it('navigates without mark-read mutation when notification is already read', async () => {
    const user = userEvent.setup();
    const notification = buildNotification({
      read_at: '2026-05-03T10:05:00.000Z',
      metadata: {
        topic_id: 7,
        post_id: 9,
        post_page: 2,
        excerpt: 'Hello there',
        actor_username: 'alice',
      },
    });

    vi.mocked(useNotifications).mockReturnValue(
      createUseNotificationsMock({
        data: { notifications: [notification] },
      }),
    );

    render(<NotificationBell />);

    expect(screen.queryByText('1')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Notifications' }));
    await user.click(screen.getByRole('button', { name: 'Open' }));

    expect(markReadMutateAsyncMock).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith({
        to: '/topics/$topicId/posts',
        params: { topicId: '7' },
        search: { page: 2 },
        hash: 'post-9',
      });
    });
  });

  it('navigates to lounge post notifications', async () => {
    const user = userEvent.setup();
    const notification = buildNotification({
      metadata: {
        lounge_post_id: 4,
        excerpt: 'Lounge mention',
        actor_username: 'alice',
        target_type: 'lounge_post',
      },
      notifiable_type: 'LoungePost',
      notifiable_id: 4,
    });

    markReadMutateAsyncMock.mockResolvedValue({
      notification: { ...notification, read_at: '2026-05-03T10:05:00.000Z' },
      unread_count: 0,
    });
    vi.mocked(useNotifications).mockReturnValue(
      createUseNotificationsMock({
        data: { notifications: [notification] },
      }),
    );

    render(<NotificationBell />);

    await user.click(screen.getByRole('button', { name: 'Notifications' }));
    await user.click(screen.getByRole('button', { name: 'Open' }));

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith({
        to: '/lounge',
        hash: 'lounge-post-4',
      });
    });
  });

  it('navigates to lounge reply notifications', async () => {
    const user = userEvent.setup();
    const notification = buildNotification({
      kind: 'reply',
      metadata: {
        lounge_post_id: 4,
        lounge_reply_id: 8,
        excerpt: 'Reply text',
        actor_username: 'alice',
        target_type: 'lounge_reply',
      },
      notifiable_type: 'LoungeReply',
      notifiable_id: 8,
    });

    markReadMutateAsyncMock.mockResolvedValue({
      notification: { ...notification, read_at: '2026-05-03T10:05:00.000Z' },
      unread_count: 0,
    });
    vi.mocked(useNotifications).mockReturnValue(
      createUseNotificationsMock({
        data: { notifications: [notification] },
      }),
    );

    render(<NotificationBell />);

    await user.click(screen.getByRole('button', { name: 'Notifications' }));

    expect(screen.getByText('replied to your lounge post')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open' }));

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith(
        expect.objectContaining({
          to: '/lounge',
          hash: 'lounge-reply-8',
          state: expect.any(Function),
        }),
      );
    });

    const navigation = navigateMock.mock.calls.at(-1)?.[0];

    expect(navigation.state({})).toEqual({ loungePostId: 4 });
  });

  it('renders and navigates followed user forum post notifications', async () => {
    const user = userEvent.setup();
    const notification = buildNotification({
      kind: 'followed_user_post',
      metadata: {
        topic_id: 7,
        post_id: 9,
        actor_username: 'alice',
        target_type: 'forum_post',
      },
      notifiable_type: 'Post',
      notifiable_id: 9,
    });

    markReadMutateAsyncMock.mockResolvedValue({
      notification: { ...notification, read_at: '2026-05-03T10:05:00.000Z' },
      unread_count: 0,
    });
    vi.mocked(useNotifications).mockReturnValue(
      createUseNotificationsMock({
        data: { notifications: [notification] },
      }),
    );

    render(<NotificationBell />);

    await user.click(screen.getByRole('button', { name: 'Notifications' }));

    expect(screen.getByText('created new content')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open' }));

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith({
        to: '/topics/$topicId/posts',
        params: { topicId: '7' },
        hash: 'post-9',
      });
    });
  });

  it('renders and navigates followed user lounge post notifications', async () => {
    const user = userEvent.setup();
    const notification = buildNotification({
      kind: 'followed_user_post',
      metadata: {
        lounge_post_id: 4,
        actor_username: 'alice',
        target_type: 'lounge_post',
      },
      notifiable_type: 'LoungePost',
      notifiable_id: 4,
    });

    markReadMutateAsyncMock.mockResolvedValue({
      notification: { ...notification, read_at: '2026-05-03T10:05:00.000Z' },
      unread_count: 0,
    });
    vi.mocked(useNotifications).mockReturnValue(
      createUseNotificationsMock({
        data: { notifications: [notification] },
      }),
    );

    render(<NotificationBell />);

    await user.click(screen.getByRole('button', { name: 'Notifications' }));

    expect(screen.getByText('created new content')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open' }));

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith({
        to: '/lounge',
        hash: 'lounge-post-4',
      });
    });
  });

  it('excludes chat notifications from the regular bell', async () => {
    const user = userEvent.setup();
    const chatNotification = buildNotification({
      id: 1,
      kind: 'message',
      metadata: {
        conversation_id: 12,
        message_id: 33,
        actor_username: 'alice',
        target_type: 'conversation',
      },
      notifiable_type: 'Message',
      notifiable_id: 33,
      actor: { id: 4, username: 'bob' },
    });
    const regularNotification = buildNotification({
      id: 2,
      kind: 'mention',
      metadata: {
        topic_id: 7,
        post_id: 9,
        excerpt: 'Still regular',
        actor_username: 'alice',
      },
    });

    vi.mocked(useNotifications).mockReturnValue(
      createUseNotificationsMock({
        data: { notifications: [chatNotification, regularNotification] },
      }),
    );

    render(<NotificationBell />);

    await user.click(screen.getByRole('button', { name: 'Notifications' }));

    expect(screen.getByText('mentioned you')).toBeInTheDocument();
    expect(screen.getByText('Still regular')).toBeInTheDocument();
    expect(screen.queryByText('sent you a message')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'bob' })).not.toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('excludes admin report notifications from the regular bell', async () => {
    const user = userEvent.setup();
    const reportNotification = buildNotification({
      id: 1,
      kind: 'content_report',
      metadata: {
        report_id: 11,
        reportable_type: 'Post',
        reportable_id: 9,
        actor_username: 'alice',
        target_type: 'admin_report',
      },
      notifiable_type: 'ContentReport',
      notifiable_id: 11,
    });
    const regularNotification = buildNotification({
      id: 2,
      metadata: {
        topic_id: 7,
        post_id: 9,
        excerpt: 'Still regular',
        actor_username: 'alice',
      },
    });

    vi.mocked(useNotifications).mockReturnValue(
      createUseNotificationsMock({
        data: { notifications: [reportNotification, regularNotification] },
      }),
    );

    render(<NotificationBell />);

    await user.click(screen.getByRole('button', { name: 'Notifications' }));

    expect(screen.getByText('Still regular')).toBeInTheDocument();
    expect(screen.queryByText('content_report')).not.toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('calls mark all as read mutation', async () => {
    const user = userEvent.setup();

    vi.mocked(useNotifications).mockReturnValue(
      createUseNotificationsMock({
        data: {
          notifications: [buildNotification(), buildNotification({ id: 2 })],
        },
      }),
    );

    render(<NotificationBell />);

    await user.click(screen.getByRole('button', { name: 'Notifications' }));
    await user.click(screen.getByRole('button', { name: 'Mark all as read' }));

    expect(markAllMutateMock).toHaveBeenCalledOnce();
  });
});

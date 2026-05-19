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

const navigateMock = vi.fn();
const markReadMutateAsyncMock = vi.fn();
const markAllMutateMock = vi.fn();

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => navigateMock,
  Link: ({
    children,
    params,
  }: {
    children: ReactNode;
    params: { username: string };
  }) => <a href={`/users/${params.username}`}>{children}</a>,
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

type UseNotificationsReturn = ReturnType<typeof useNotifications>;
type UseNotificationUnreadCountReturn = ReturnType<
  typeof useNotificationUnreadCount
>;
type UseMarkNotificationReadReturn = ReturnType<typeof useMarkNotificationRead>;
type UseMarkAllNotificationsReadReturn = ReturnType<
  typeof useMarkAllNotificationsRead
>;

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
  overrides: Partial<UseNotificationsReturn> = {},
): UseNotificationsReturn {
  return {
    data: { notifications: [] },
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
    promise: Promise.resolve({ notifications: [] }),
    remove: vi.fn(),
    ...overrides,
  } as UseNotificationsReturn;
}

function createUseNotificationUnreadCountMock(
  overrides: Partial<UseNotificationUnreadCountReturn> = {},
): UseNotificationUnreadCountReturn {
  return {
    data: { unread_count: 0 },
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
    promise: Promise.resolve({ unread_count: 0 }),
    remove: vi.fn(),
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
    vi.mocked(useNotificationUnreadCount).mockReturnValue(
      createUseNotificationUnreadCountMock({
        data: { unread_count: 3 },
      }),
    );

    render(<NotificationBell />);

    expect(screen.getByText('3')).toBeInTheDocument();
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
  });

  it('marks a notification as read and navigates on click', async () => {
    const user = userEvent.setup();
    const notification = buildNotification();

    markReadMutateAsyncMock.mockResolvedValue({
      notification: { ...notification, read_at: '2026-05-03T10:05:00.000Z' },
      unread_count: 0,
    });

    vi.mocked(useNotifications).mockReturnValue(
      createUseNotificationsMock({
        data: { notifications: [notification] },
      }),
    );
    vi.mocked(useNotificationUnreadCount).mockReturnValue(
      createUseNotificationUnreadCountMock({
        data: { unread_count: 1 },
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
      expect(navigateMock).toHaveBeenCalledWith({
        to: '/lounge',
        hash: 'lounge-reply-8',
        state: { loungePostId: 4 },
      });
    });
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

  it('renders and navigates message notifications', async () => {
    const user = userEvent.setup();
    const notification = buildNotification({
      kind: 'message',
      metadata: {
        conversation_id: 12,
        message_id: 33,
        actor_username: 'alice',
        target_type: 'conversation',
      },
      notifiable_type: 'Message',
      notifiable_id: 33,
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

    expect(screen.getByText('sent you a message')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open' }));

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith({
        to: '/messages/$conversationId',
        params: { conversationId: '12' },
      });
    });
  });

  it('calls mark all as read mutation', async () => {
    const user = userEvent.setup();

    vi.mocked(useNotifications).mockReturnValue(
      createUseNotificationsMock({
        data: { notifications: [buildNotification()] },
      }),
    );
    vi.mocked(useNotificationUnreadCount).mockReturnValue(
      createUseNotificationUnreadCountMock({
        data: { unread_count: 2 },
      }),
    );

    render(<NotificationBell />);

    await user.click(screen.getByRole('button', { name: 'Notifications' }));
    await user.click(screen.getByRole('button', { name: 'Mark all as read' }));

    expect(markAllMutateMock).toHaveBeenCalledOnce();
  });
});

import type { ReactNode } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Notification } from '@forum/shared';
import { NotificationsPage } from './NotificationsPage';
import { useInfiniteNotifications } from '../../hooks/queries/notifications/useInfiniteNotifications';
import { useMarkNotificationRead } from '../../hooks/queries/notifications/useMarkNotificationRead';
import { useAuth } from '../../ui/auth/useAuth';

const navigateMock = vi.fn();
const fetchNextPageMock = vi.fn();
const markReadMutateAsyncMock = vi.fn();

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => navigateMock,
  Link: ({
    children,
    params,
    className,
  }: {
    children: ReactNode;
    params?: { username: string };
    className?: string;
  }) => (
    <a
      href={params?.username ? `/users/${params.username}` : '#'}
      className={className}
    >
      {children}
    </a>
  ),
}));

vi.mock('../../ui/auth/AuthenticatedOnly', () => ({
  AuthenticatedOnly: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
}));

vi.mock('../../hooks/queries/notifications/useInfiniteNotifications', () => ({
  useInfiniteNotifications: vi.fn(),
}));

vi.mock('../../hooks/queries/notifications/useMarkNotificationRead', () => ({
  useMarkNotificationRead: vi.fn(),
}));

vi.mock('../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../ui/feedback/ErrorState', () => ({
  ErrorState: ({ error }: { error: { error?: { message?: string } } }) => (
    <div>{error.error?.message ?? 'Error'}</div>
  ),
}));

vi.mock('../../ui/feedback/EmptyState', () => ({
  EmptyState: ({ title }: { title: string }) => <div>{title}</div>,
}));

type UseInfiniteNotificationsReturn = ReturnType<
  typeof useInfiniteNotifications
>;
type UseMarkNotificationReadReturn = ReturnType<typeof useMarkNotificationRead>;

const notification: Notification = {
  id: 3,
  kind: 'mention',
  read_at: null,
  created_at: '2026-05-03T10:00:00.000Z',
  metadata: {
    topic_id: 7,
    post_id: 9,
    post_page: 2,
    excerpt: 'Hello there',
    actor_username: 'alice',
  },
  notifiable_type: 'Post',
  notifiable_id: 9,
  actor: {
    id: 2,
    username: 'alice',
  },
};

function createUseInfiniteNotificationsMock(
  overrides: Partial<UseInfiniteNotificationsReturn> = {},
): UseInfiniteNotificationsReturn {
  return {
    notifications: [],
    data: undefined,
    error: null,
    isLoading: false,
    isSuccess: true,
    isError: false,
    isPending: false,
    fetchStatus: 'idle',
    status: 'success',
    fetchNextPage: fetchNextPageMock,
    hasNextPage: false,
    isFetchingNextPage: false,
    refetch: vi.fn(),
    ...overrides,
  } as UseInfiniteNotificationsReturn;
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

describe('NotificationsPage', () => {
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
    vi.mocked(useInfiniteNotifications).mockReturnValue(
      createUseInfiniteNotificationsMock(),
    );
    vi.mocked(useMarkNotificationRead).mockReturnValue(
      createUseMarkNotificationReadMock(),
    );
  });

  it('renders notifications', () => {
    vi.mocked(useInfiniteNotifications).mockReturnValue(
      createUseInfiniteNotificationsMock({
        notifications: [notification],
      }),
    );

    render(<NotificationsPage />);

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

  it('renders empty state', () => {
    render(<NotificationsPage />);

    expect(screen.getByText('No notifications yet.')).toBeInTheDocument();
  });

  it('does not enable notifications while auth is bootstrapping', () => {
    vi.mocked(useAuth).mockReturnValue({
      status: 'bootstrapping',
      user: null,
      setSession: vi.fn(),
      setUser: vi.fn(),
      setStatus: vi.fn(),
      clearSession: vi.fn(),
    });

    render(<NotificationsPage />);

    expect(useInfiniteNotifications).toHaveBeenCalledWith(false);
  });

  it('loads more notifications', async () => {
    const user = userEvent.setup();

    vi.mocked(useInfiniteNotifications).mockReturnValue(
      createUseInfiniteNotificationsMock({
        notifications: [notification],
        hasNextPage: true,
      }),
    );

    render(<NotificationsPage />);

    await user.click(screen.getByRole('button', { name: 'Load more' }));

    expect(fetchNextPageMock).toHaveBeenCalledOnce();
  });

  it('marks unread notification as read and navigates', async () => {
    const user = userEvent.setup();

    markReadMutateAsyncMock.mockResolvedValue({
      notification: { ...notification, read_at: '2026-05-03T10:05:00.000Z' },
      unread_count: 0,
    });
    vi.mocked(useInfiniteNotifications).mockReturnValue(
      createUseInfiniteNotificationsMock({
        notifications: [notification],
      }),
    );

    render(<NotificationsPage />);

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
    const readNotification: Notification = {
      ...notification,
      read_at: '2026-05-03T10:05:00.000Z',
    };

    vi.mocked(useInfiniteNotifications).mockReturnValue(
      createUseInfiniteNotificationsMock({
        notifications: [readNotification],
      }),
    );

    render(<NotificationsPage />);

    expect(screen.getByText('Read')).toBeInTheDocument();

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

  it('navigates lounge post notifications to the thread page', async () => {
    const user = userEvent.setup();
    const loungeNotification: Notification = {
      ...notification,
      metadata: {
        lounge_post_id: 4,
        excerpt: 'Lounge mention',
        actor_username: 'alice',
        target_type: 'lounge_post',
      },
      notifiable_type: 'LoungePost',
      notifiable_id: 4,
    };

    markReadMutateAsyncMock.mockResolvedValue({
      notification: {
        ...loungeNotification,
        read_at: '2026-05-03T10:05:00.000Z',
      },
      unread_count: 0,
    });
    vi.mocked(useInfiniteNotifications).mockReturnValue(
      createUseInfiniteNotificationsMock({
        notifications: [loungeNotification],
      }),
    );

    render(<NotificationsPage />);

    await user.click(screen.getByRole('button', { name: 'Open' }));

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith({
        to: '/lounge/posts/$loungePostId',
        params: { loungePostId: '4' },
      });
    });
  });

  it('navigates lounge reply notifications to the parent thread', async () => {
    const user = userEvent.setup();
    const loungeNotification: Notification = {
      ...notification,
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
    };

    markReadMutateAsyncMock.mockResolvedValue({
      notification: {
        ...loungeNotification,
        read_at: '2026-05-03T10:05:00.000Z',
      },
      unread_count: 0,
    });
    vi.mocked(useInfiniteNotifications).mockReturnValue(
      createUseInfiniteNotificationsMock({
        notifications: [loungeNotification],
      }),
    );

    render(<NotificationsPage />);

    await user.click(screen.getByRole('button', { name: 'Open' }));

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith({
        to: '/lounge/posts/$loungePostId',
        params: { loungePostId: '4' },
        hash: 'lounge-reply-8',
      });
    });
  });

  it('renders error state', () => {
    vi.mocked(useInfiniteNotifications).mockReturnValue(
      createUseInfiniteNotificationsMock({
        error: {
          error: {
            code: 'unauthorized',
            message: 'Please sign in',
            details: {},
          },
        },
        isError: true,
        status: 'error',
      }),
    );

    render(<NotificationsPage />);

    expect(screen.getByText('Please sign in')).toBeInTheDocument();
  });
});

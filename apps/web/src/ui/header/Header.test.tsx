import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { MouseEvent, ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Header } from './Header';
import { useSignOut } from '../../hooks/queries/auth/useSignOut';
import { useAuth } from '../auth/useAuth';
import { useTheme } from '../theme/useTheme';
import { NotificationBell } from './NotificationBell';
import { useConversations } from '../../hooks/queries/messages/useConversations';
import { useAdminReportsPendingCount } from '../../hooks/queries/reports/useAdminReportsPendingCount';
import { useConversationsSocket } from '../../hooks/ui/messages/useConversationsSocket';
import { conversation } from '../../hooks/queries/messages/messageHookTestFixtures';

const signOutMutateMock = vi.fn();
const toggleThemeMock = vi.fn();

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    to,
    className,
    onClick,
    ...props
  }: {
    children: ReactNode;
    to: string;
    className?: string;
    onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
    'aria-label'?: string;
  }) => (
    <a
      href={to}
      className={className}
      {...props}
      onClick={(event) => {
        event.preventDefault();
        onClick?.(event);
      }}
    >
      {children}
    </a>
  ),
}));

vi.mock('../../hooks/queries/auth/useSignOut', () => ({
  useSignOut: vi.fn(),
}));

vi.mock('../auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../theme/useTheme', () => ({
  useTheme: vi.fn(),
}));

vi.mock('./NotificationBell', () => ({
  NotificationBell: vi.fn(() => <div>Notification bell</div>),
}));

vi.mock('../../hooks/queries/messages/useConversations', () => ({
  useConversations: vi.fn(),
}));

vi.mock('../../hooks/queries/reports/useAdminReportsPendingCount', () => ({
  useAdminReportsPendingCount: vi.fn(),
}));

vi.mock('../../hooks/ui/messages/useConversationsSocket', () => ({
  useConversationsSocket: vi.fn(),
}));

type UseAuthReturn = ReturnType<typeof useAuth>;
type UseThemeReturn = ReturnType<typeof useTheme>;
type UseSignOutReturn = ReturnType<typeof useSignOut>;
type UseConversationsReturn = ReturnType<typeof useConversations>;
type UseAdminReportsPendingCountReturn = ReturnType<
  typeof useAdminReportsPendingCount
>;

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

function createUseThemeMock(
  overrides: Partial<UseThemeReturn> = {},
): UseThemeReturn {
  return {
    theme: 'dark',
    toggleTheme: toggleThemeMock,
    setTheme: vi.fn(),
    ...overrides,
  };
}

function createUseSignOutMock(
  overrides: Partial<UseSignOutReturn> = {},
): UseSignOutReturn {
  return {
    mutate: signOutMutateMock,
    isPending: false,
    error: null,
    data: undefined,
    variables: undefined,
    isError: false,
    isIdle: true,
    isPaused: false,
    isSuccess: false,
    status: 'idle',
    failureCount: 0,
    failureReason: null,
    submittedAt: 0,
    mutateAsync: vi.fn(),
    reset: vi.fn(),
    context: undefined,
    ...overrides,
  } as UseSignOutReturn;
}

describe('Header', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
    vi.mocked(useTheme).mockReturnValue(createUseThemeMock());
    vi.mocked(useSignOut).mockReturnValue(createUseSignOutMock());
    vi.mocked(useConversations).mockReturnValue({
      data: { conversations: [] },
      error: null,
      isLoading: false,
    } as UseConversationsReturn);
    vi.mocked(useAdminReportsPendingCount).mockReturnValue({
      data: { pending_count: 0 },
      error: null,
      isLoading: false,
    } as UseAdminReportsPendingCountReturn);
  });

  it('renders guest navigation', () => {
    render(<Header />);

    expect(screen.getByRole('link', { name: 'Forum' })).toHaveAttribute(
      'href',
      '/categories',
    );
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute(
      'href',
      '/categories',
    );
    expect(screen.getByRole('link', { name: 'Lounge' })).toHaveAttribute(
      'href',
      '/lounge',
    );
    expect(screen.getByRole('link', { name: 'Search' })).toHaveAttribute(
      'href',
      '/search',
    );
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
      'href',
      '/sign_in',
    );
    expect(screen.getByRole('link', { name: 'Sign up' })).toHaveAttribute(
      'href',
      '/sign_up',
    );
    expect(
      screen.queryByRole('link', { name: 'Profile' }),
    ).not.toBeInTheDocument();
  });

  it('renders authenticated navigation', async () => {
    const user = userEvent.setup();

    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: {
          id: 1,
          email: 'test@example.com',
          username: 'tester',
          role: 'member',
        },
      }),
    );

    render(<Header />);

    expect(screen.getByText('tester')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Profile' })).toHaveAttribute(
      'href',
      '/profile',
    );
    expect(screen.getByRole('link', { name: 'Messages' })).toHaveAttribute(
      'href',
      '/messages',
    );
    expect(screen.getByRole('link', { name: 'Files' })).toHaveAttribute(
      'href',
      '/files',
    );
    expect(screen.getByRole('link', { name: 'Demo Mailbox' })).toHaveAttribute(
      'href',
      '/demo-mailbox',
    );
    expect(useConversationsSocket).toHaveBeenCalled();
    expect(
      screen.getByRole('button', { name: 'Sign out' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Notification bell')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Toggle navigation menu' }),
    );

    const mobileNavigation = screen.getByRole('navigation', {
      name: 'Mobile navigation',
    });

    const mobileProfileLink = within(mobileNavigation).getByRole('link', {
      name: 'Profile',
    });

    expect(mobileProfileLink).toHaveAttribute('href', '/profile');
    expect(mobileProfileLink).toHaveClass(
      'inline-flex',
      'items-center',
      'justify-center',
      'text-center',
    );
  });

  it('closes the mobile menu when a mobile navigation link is clicked', async () => {
    const user = userEvent.setup();

    render(<Header />);

    await user.click(
      screen.getByRole('button', { name: 'Toggle navigation menu' }),
    );

    const mobileNavigation = screen.getByRole('navigation', {
      name: 'Mobile navigation',
    });

    await user.click(
      within(mobileNavigation).getByRole('link', { name: 'Home' }),
    );

    expect(
      screen.queryByRole('navigation', { name: 'Mobile navigation' }),
    ).not.toBeInTheDocument();
  });

  it('shows authenticated desktop profile access to the current user profile', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: {
          id: 1,
          email: 'test@example.com',
          username: 'tester',
          role: 'member',
        },
      }),
    );

    render(<Header />);

    const profileLink = screen.getByRole('link', { name: 'Profile' });

    expect(profileLink).toHaveAttribute('href', '/profile');
    expect(profileLink).toHaveClass(
      'items-center',
      'justify-center',
      'h-[38px]',
      'box-border',
      'rounded-xl',
      'px-3',
      'py-2',
      'text-sm',
      'leading-5',
      'min-[1095px]:inline-flex',
    );
    expect(profileLink.querySelector('[aria-hidden="true"]')).toHaveClass(
      'h-5',
      'w-5',
      'overflow-hidden',
    );
  });

  it('renders admin navigation for admins only', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: {
          id: 1,
          email: 'admin@example.com',
          username: 'admin',
          role: 'admin',
        },
      }),
    );

    render(<Header />);

    expect(screen.getByRole('link', { name: 'Admin' })).toHaveAttribute(
      'href',
      '/admin/users',
    );
    expect(screen.getByRole('link', { name: 'Reports' })).toHaveAttribute(
      'href',
      '/admin/reports',
    );
  });

  it('renders admin report count for admins', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: {
          id: 1,
          email: 'admin@example.com',
          username: 'admin',
          role: 'admin',
        },
      }),
    );
    vi.mocked(useAdminReportsPendingCount).mockReturnValue({
      data: { pending_count: 4 },
      error: null,
      isLoading: false,
    } as UseAdminReportsPendingCountReturn);

    render(<Header />);

    expect(
      screen.getByRole('link', { name: 'Reports, 4 pending' }),
    ).toHaveAttribute('href', '/admin/reports');
  });

  it('renders bootstrapping state', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'bootstrapping',
      }),
    );

    render(<Header />);

    expect(screen.getByText('Loading session...')).toBeInTheDocument();
  });

  it('hides notification bell for guests', () => {
    render(<Header />);

    expect(screen.queryByText('Notification bell')).not.toBeInTheDocument();
    expect(NotificationBell).not.toHaveBeenCalled();
  });

  it('shows chat unread count on the messages link', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: {
          id: 1,
          email: 'test@example.com',
          username: 'tester',
          role: 'member',
        },
      }),
    );
    vi.mocked(useConversations).mockReturnValue({
      data: {
        conversations: [
          { ...conversation, unread_count: 2 },
          { ...conversation, id: 4, unread_count: 1 },
        ],
      },
      error: null,
      isLoading: false,
    } as UseConversationsReturn);

    render(<Header />);

    expect(
      screen.getByRole('link', { name: 'Messages, 3 unread' }),
    ).toHaveAttribute('href', '/messages');
  });

  it('toggles theme', async () => {
    const user = userEvent.setup();

    render(<Header />);

    await user.click(
      screen.getByRole('button', { name: 'Switch to light mode' }),
    );

    expect(toggleThemeMock).toHaveBeenCalledOnce();
  });

  it('signs out authenticated user', async () => {
    const user = userEvent.setup();

    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: {
          id: 1,
          email: 'test@example.com',
          username: 'tester',
          role: 'member',
        },
      }),
    );

    render(<Header />);

    await user.click(screen.getByRole('button', { name: 'Sign out' }));

    expect(signOutMutateMock).toHaveBeenCalledOnce();
  });

  it('disables sign out button while pending', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: {
          id: 1,
          email: 'test@example.com',
          username: 'tester',
          role: 'member',
        },
      }),
    );

    vi.mocked(useSignOut).mockReturnValue(
      createUseSignOutMock({
        isIdle: false,
        isPending: true,
        status: 'pending',
      }),
    );

    render(<Header />);

    expect(
      screen.getByRole('button', { name: 'Signing out...' }),
    ).toBeDisabled();
  });
});

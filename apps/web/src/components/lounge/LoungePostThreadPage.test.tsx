import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError } from '@forum/shared';
import { loungePost } from '../../hooks/queries/lounge/loungeHookTestFixtures';
import { useAuth } from '../../ui/auth/useAuth';
import { useLoungePost } from '../../hooks/queries/lounge/useLoungePost';
import { useLoungePosts } from '../../hooks/queries/lounge/useLoungePosts';
import { LoungePostCard } from './LoungePostCard';
import { LoungePostThreadPage } from './LoungePostThreadPage';

const routerMocks = {
  hash: '',
  loungePostId: '7',
};

vi.mock('@tanstack/react-router', () => ({
  useLocation: () => ({ hash: routerMocks.hash }),
  useParams: () => ({ loungePostId: routerMocks.loungePostId }),
  Link: ({
    children,
    to,
    className,
  }: {
    children: ReactNode;
    to: string;
    className?: string;
  }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}));

vi.mock('../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useLoungePost', () => ({
  useLoungePost: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useLoungePosts', () => ({
  useLoungePosts: vi.fn(),
}));

vi.mock('./LoungePostCard', () => ({
  LoungePostCard: vi.fn(() => <li>Thread card</li>),
}));

type UseLoungePostReturn = ReturnType<typeof useLoungePost>;

function createUseLoungePostMock(
  overrides: Partial<UseLoungePostReturn> = {},
): UseLoungePostReturn {
  return {
    data: { lounge_post: loungePost },
    error: null,
    isLoading: false,
    isSuccess: true,
    isError: false,
    isPending: false,
    fetchStatus: 'idle',
    status: 'success',
    refetch: vi.fn(),
    ...overrides,
  } as UseLoungePostReturn;
}

describe('LoungePostThreadPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    routerMocks.hash = '';
    routerMocks.loungePostId = '7';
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
    vi.mocked(useLoungePost).mockReturnValue(createUseLoungePostMock());
  });

  it('fetches one lounge post and renders the thread card', () => {
    render(<LoungePostThreadPage />);

    expect(useLoungePost).toHaveBeenCalledWith(7);
    expect(useLoungePosts).not.toHaveBeenCalled();
    expect(screen.getByRole('link', { name: '← Back to Lounge' })).toHaveAttribute(
      'href',
      '/lounge',
    );
    expect(LoungePostCard).toHaveBeenCalledWith(
      expect.objectContaining({
        defaultRepliesExpanded: true,
        isAuthenticated: true,
        post: loungePost,
        targetElementId: null,
        targetLoungePostId: null,
      }),
      undefined,
    );
  });

  it('passes reply hash highlighting into the card', () => {
    routerMocks.hash = 'lounge-reply-5';

    render(<LoungePostThreadPage />);

    expect(LoungePostCard).toHaveBeenCalledWith(
      expect.objectContaining({
        targetElementId: 'lounge-reply-5',
        targetLoungePostId: 7,
      }),
      undefined,
    );
  });

  it('shows an invalid id message without fetching a post', () => {
    routerMocks.loungePostId = 'bad-id';

    render(<LoungePostThreadPage />);

    expect(useLoungePost).toHaveBeenCalledWith(null);
    expect(screen.getByText('Invalid lounge post id.')).toBeInTheDocument();
  });

  it('renders loading and error states', () => {
    vi.mocked(useLoungePost).mockReturnValue(
      createUseLoungePostMock({
        data: undefined,
        isLoading: true,
        status: 'pending',
      }),
    );

    const { rerender } = render(<LoungePostThreadPage />);

    expect(screen.getByText('Loading lounge post...')).toBeInTheDocument();

    vi.mocked(useLoungePost).mockReturnValue(
      createUseLoungePostMock({
        data: undefined,
        error: {
          error: { code: 'not_found', message: 'Not found', details: {} },
        } satisfies ApiError,
        isError: true,
        isLoading: false,
        status: 'error',
      }),
    );

    rerender(<LoungePostThreadPage />);

    expect(
      screen.getByRole('heading', { name: 'Not found' }),
    ).toBeInTheDocument();
  });
});

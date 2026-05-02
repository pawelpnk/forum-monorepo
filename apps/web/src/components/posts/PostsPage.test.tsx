import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PostsPage } from './PostsPage';
import { useAuth } from '../../ui/auth/useAuth';

type UsePostsReturn = ReturnType<typeof usePosts>;
type UseCategoriesReturn = ReturnType<typeof useCategories>;
type UseAuthReturn = ReturnType<typeof useAuth>;

function createUsePostsMock(
  overrides: Partial<UsePostsReturn> = {},
): UsePostsReturn {
  return {
    data: undefined,
    error: null,
    isLoading: false,
    isError: false,
    isPending: false,
    isSuccess: false,
    status: 'pending',
    fetchStatus: 'idle',
    refetch: vi.fn(),
    ...overrides,
  } as UsePostsReturn;
}

function createUseCategoriesMock(
  overrides: Partial<UseCategoriesReturn> = {},
): UseCategoriesReturn {
  return {
    data: undefined,
    error: null,
    isLoading: false,
    isError: false,
    isPending: false,
    isSuccess: false,
    status: 'pending',
    fetchStatus: 'idle',
    refetch: vi.fn(),
    ...overrides,
  } as UseCategoriesReturn;
}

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

vi.mock('@tanstack/react-router', () => ({
  useParams: vi.fn(),
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));

vi.mock('../../hooks/queries/posts/usePosts', () => ({
  usePosts: vi.fn(),
}));

vi.mock('../../hooks/queries/categories/useCategories', () => ({
  useCategories: vi.fn(),
}));

vi.mock('../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../ui/feedback/ErrorState', () => ({
  ErrorState: ({ error }: { error: { message?: string } }) => (
    <div>{error.message ?? 'Error'}</div>
  ),
}));

vi.mock('../../ui/feedback/EmptyState', () => ({
  EmptyState: ({ title }: { title: string }) => <div>{title}</div>,
}));

vi.mock('../../ui/navigation/Breadcrumbs', () => ({
  Breadcrumbs: ({ items }: { items: Array<{ label: string }> }) => (
    <nav>
      {items.map((item) => (
        <span key={item.label}>{item.label}</span>
      ))}
    </nav>
  ),
}));

vi.mock('./NewPostForm', () => ({
  NewPostForm: ({ topicId }: { topicId: number }) => (
    <div>NewPostForm topicId={topicId}</div>
  ),
}));

import { useParams } from '@tanstack/react-router';
import { usePosts } from '../../hooks/queries/posts/usePosts';
import { useCategories } from '../../hooks/queries/categories/useCategories';

describe('PostsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
  });

  it('renders invalid topic id message when route param is not a number', () => {
    vi.mocked(useParams).mockReturnValue({ topicId: 'abc' } as never);

    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: undefined,
        isLoading: false,
        error: null,
      }),
    );

    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [],
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(screen.getByText('Invalid topic id.')).toBeInTheDocument();
  });

  it('renders empty state when topic has no posts', () => {
    vi.mocked(useParams).mockReturnValue({ topicId: '7' } as never);

    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
          },
          posts: [],
        },
        isLoading: false,
        isSuccess: true,
        status: 'success',
        error: null,
      }),
    );

    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [{ id: 3, name: 'General' }],
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(screen.getByText('No posts yet.')).toBeInTheDocument();
    expect(screen.getByText('Sign in to add a reply.')).toBeInTheDocument();
  });

  it('renders empty state and add reply form for authenticated user with no posts', () => {
    vi.mocked(useParams).mockReturnValue({ topicId: '7' } as never);
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: {
          id: 1,
          email: 'test@example.com',
          username: 'tester',
        },
      }),
    );

    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
          },
          posts: [],
        },
        isLoading: false,
        isSuccess: true,
        status: 'success',
        error: null,
      }),
    );

    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [{ id: 3, name: 'General' }],
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(screen.getByText('No posts yet.')).toBeInTheDocument();
    expect(screen.getByText('Add a reply')).toBeInTheDocument();
    expect(screen.getByText('NewPostForm topicId=7')).toBeInTheDocument();
  });

  it('guest sees sign-in notice', () => {
    vi.mocked(useParams).mockReturnValue({ topicId: '7' } as never);

    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
          },
          posts: [{ id: 1, topic_id: 7, body: 'First post' }],
        },
        isLoading: false,
        isSuccess: true,
        status: 'success',
        error: null,
      }),
    );

    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [{ id: 3, name: 'General' }],
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(screen.getByText('Sign in to add a reply.')).toBeInTheDocument();
  });

  it('guest does not see add reply form', () => {
    vi.mocked(useParams).mockReturnValue({ topicId: '7' } as never);

    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
          },
          posts: [{ id: 1, topic_id: 7, body: 'First post' }],
        },
        isLoading: false,
        isSuccess: true,
        status: 'success',
        error: null,
      }),
    );

    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [{ id: 3, name: 'General' }],
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(screen.queryByText('Add a reply')).not.toBeInTheDocument();
    expect(screen.queryByText('NewPostForm topicId=7')).not.toBeInTheDocument();
  });

  it('authenticated user sees add reply form', () => {
    vi.mocked(useParams).mockReturnValue({ topicId: '7' } as never);
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: {
          id: 1,
          email: 'test@example.com',
          username: 'tester',
        },
      }),
    );

    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
          },
          posts: [
            { id: 1, topic_id: 7, body: 'First post' },
            { id: 2, topic_id: 7, body: 'Second post' },
          ],
        },
        isLoading: false,
        isSuccess: true,
        status: 'success',
        error: null,
      }),
    );

    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [{ id: 3, name: 'General' }],
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<PostsPage />);

    expect(screen.getByRole('heading', { name: 'Posts' })).toBeInTheDocument();
    expect(screen.getByText('First post')).toBeInTheDocument();
    expect(screen.getByText('Second post')).toBeInTheDocument();

    expect(screen.getByText('Categories')).toBeInTheDocument();
    expect(screen.getByText('General')).toBeInTheDocument();
    expect(screen.getAllByText('Welcome')).toHaveLength(2);

    expect(screen.getByText('Add a reply')).toBeInTheDocument();
    expect(screen.getByText('NewPostForm topicId=7')).toBeInTheDocument();
  });
});

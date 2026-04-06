import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PostsPage } from './PostsPage';

type UsePostsReturn = ReturnType<typeof usePosts>;
type UseCategoriesReturn = ReturnType<typeof useCategories>;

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

vi.mock('../../ui/ErrorState', () => ({
  ErrorState: ({ error }: { error: { message?: string } }) => (
    <div>{error.message ?? 'Error'}</div>
  ),
}));

vi.mock('../../ui/EmptyState', () => ({
  EmptyState: ({ title }: { title: string }) => <div>{title}</div>,
}));

vi.mock('../../ui/Breadcrumbs', () => ({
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
  });

  it('renders posts, breadcrumbs and new post form', () => {
    vi.mocked(useParams).mockReturnValue({ topicId: '7' } as never);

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

    expect(screen.getByText('NewPostForm topicId=7')).toBeInTheDocument();
  });
});

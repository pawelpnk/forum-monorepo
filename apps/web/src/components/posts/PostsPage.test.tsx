import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PostsPage } from './PostsPage';
import { useAuth } from '../../ui/auth/useAuth';
import { useUpdatePost } from '../../hooks/queries/posts/useUpdatePost';
import { useDeletePost } from '../../hooks/queries/posts/useDeletePost';

type UsePostsReturn = ReturnType<typeof usePosts>;
type UseCategoriesReturn = ReturnType<typeof useCategories>;
type UseAuthReturn = ReturnType<typeof useAuth>;
type UseUpdatePostReturn = ReturnType<typeof useUpdatePost>;
type UseDeletePostReturn = ReturnType<typeof useDeletePost>;

const updateMutateMock = vi.fn();
const deleteMutateMock = vi.fn();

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

function createUseUpdatePostMock(
  overrides: Partial<UseUpdatePostReturn> = {},
): UseUpdatePostReturn {
  return {
    mutate: updateMutateMock,
    mutateAsync: vi.fn(),
    reset: vi.fn(),
    status: 'idle',
    isIdle: true,
    isPending: false,
    isSuccess: false,
    isError: false,
    isPaused: false,
    failureCount: 0,
    failureReason: null,
    data: undefined,
    error: null,
    variables: undefined,
    submittedAt: 0,
    context: undefined,
    ...overrides,
  } as UseUpdatePostReturn;
}

function createUseDeletePostMock(
  overrides: Partial<UseDeletePostReturn> = {},
): UseDeletePostReturn {
  return {
    mutate: deleteMutateMock,
    mutateAsync: vi.fn(),
    reset: vi.fn(),
    status: 'idle',
    isIdle: true,
    isPending: false,
    isSuccess: false,
    isError: false,
    isPaused: false,
    failureCount: 0,
    failureReason: null,
    data: undefined,
    error: null,
    variables: undefined,
    submittedAt: 0,
    context: undefined,
    ...overrides,
  } as UseDeletePostReturn;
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

vi.mock('../../hooks/queries/posts/useUpdatePost', () => ({
  useUpdatePost: vi.fn(),
}));

vi.mock('../../hooks/queries/posts/useDeletePost', () => ({
  useDeletePost: vi.fn(),
}));

vi.mock('../../ui/feedback/ErrorState', () => ({
  ErrorState: ({
    error,
  }: {
    error: {
      message?: string;
      error?: { message?: string };
    };
  }) => <div>{error.message ?? error.error?.message ?? 'Error'}</div>,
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
    vi.mocked(useUpdatePost).mockReturnValue(createUseUpdatePostMock());
    vi.mocked(useDeletePost).mockReturnValue(createUseDeletePostMock());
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
            can_delete: false,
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
            can_delete: false,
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
            can_delete: false,
          },
          posts: [
            {
              id: 1,
              topic_id: 7,
              user_id: 1,
              body: 'First post',
              can_edit: false,
              can_delete: false,
            },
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
            can_delete: false,
          },
          posts: [
            {
              id: 1,
              topic_id: 7,
              user_id: 1,
              body: 'First post',
              can_edit: false,
              can_delete: false,
            },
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
            can_delete: false,
          },
          posts: [
            {
              id: 1,
              topic_id: 7,
              user_id: 1,
              body: 'First post',
              can_edit: false,
              can_delete: false,
            },
            {
              id: 2,
              topic_id: 7,
              user_id: 2,
              body: 'Second post',
              can_edit: false,
              can_delete: false,
            },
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

  it('renders Edit button only when can_edit is true', () => {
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
            can_delete: false,
          },
          posts: [
            {
              id: 1,
              topic_id: 7,
              user_id: 1,
              body: 'Editable post',
              can_edit: true,
              can_delete: false,
            },
            {
              id: 2,
              topic_id: 7,
              user_id: 2,
              body: 'Locked post',
              can_edit: false,
              can_delete: false,
            },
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

    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Delete' }),
    ).not.toBeInTheDocument();
  });

  it('renders Delete button only when can_delete is true', () => {
    vi.mocked(useParams).mockReturnValue({ topicId: '7' } as never);
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: {
          id: 1,
          email: 'admin@example.com',
          username: 'admin',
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
            can_delete: false,
          },
          posts: [
            {
              id: 1,
              topic_id: 7,
              user_id: 1,
              body: 'Moderated post',
              can_edit: false,
              can_delete: true,
            },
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

    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Edit' }),
    ).not.toBeInTheDocument();
  });

  it('edit flow saves updated body', async () => {
    const user = userEvent.setup();
    let capturedOnSuccess: (() => void) | undefined;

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
    vi.mocked(useUpdatePost).mockReturnValue(
      createUseUpdatePostMock({
        mutate: vi.fn((_variables, options) => {
          capturedOnSuccess = options?.onSuccess;
        }),
      }),
    );
    vi.mocked(usePosts).mockReturnValue(
      createUsePostsMock({
        data: {
          topic: {
            id: 7,
            title: 'Welcome',
            category_id: 3,
            can_delete: false,
          },
          posts: [
            {
              id: 1,
              topic_id: 7,
              user_id: 1,
              body: 'Editable post',
              can_edit: true,
              can_delete: false,
            },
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

    await user.click(screen.getByRole('button', { name: 'Edit' }));

    const textarea = screen.getByRole('textbox', { name: 'Edit post 1' });
    expect(textarea).toHaveValue('Editable post');

    await user.clear(textarea);
    await user.type(textarea, 'Updated post');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(
      vi.mocked(useUpdatePost).mock.results[0]?.value.mutate,
    ).toHaveBeenCalledWith(
      { postId: 1, body: 'Updated post' },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );

    act(() => {
      capturedOnSuccess?.();
    });

    expect(
      screen.queryByRole('textbox', { name: 'Edit post 1' }),
    ).not.toBeInTheDocument();
  });

  it('cancel edit hides textarea', async () => {
    const user = userEvent.setup();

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
            can_delete: false,
          },
          posts: [
            {
              id: 1,
              topic_id: 7,
              user_id: 1,
              body: 'Editable post',
              can_edit: true,
              can_delete: false,
            },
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

    await user.click(screen.getByRole('button', { name: 'Edit' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(
      screen.queryByRole('textbox', { name: 'Edit post 1' }),
    ).not.toBeInTheDocument();
  });

  it('delete flow calls mutation when confirmed', async () => {
    const user = userEvent.setup();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    vi.mocked(useParams).mockReturnValue({ topicId: '7' } as never);
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: {
          id: 1,
          email: 'admin@example.com',
          username: 'admin',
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
            can_delete: false,
          },
          posts: [
            {
              id: 1,
              topic_id: 7,
              user_id: 1,
              body: 'Moderated post',
              can_edit: false,
              can_delete: true,
            },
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

    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(confirmSpy).toHaveBeenCalledWith('Delete this post?');
    expect(deleteMutateMock).toHaveBeenCalledWith(1);
  });

  it('delete flow does not call mutation when confirm is false', async () => {
    const user = userEvent.setup();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);

    vi.mocked(useParams).mockReturnValue({ topicId: '7' } as never);
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
        user: {
          id: 1,
          email: 'admin@example.com',
          username: 'admin',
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
            can_delete: false,
          },
          posts: [
            {
              id: 1,
              topic_id: 7,
              user_id: 1,
              body: 'Moderated post',
              can_edit: false,
              can_delete: true,
            },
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

    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(confirmSpy).toHaveBeenCalledWith('Delete this post?');
    expect(deleteMutateMock).not.toHaveBeenCalled();
  });

  it('post without capabilities does not render actions', () => {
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
            can_delete: false,
          },
          posts: [
            {
              id: 1,
              topic_id: 7,
              user_id: 1,
              body: 'Plain post',
              can_edit: false,
              can_delete: false,
            },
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

    expect(
      screen.queryByRole('button', { name: 'Edit' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Delete' }),
    ).not.toBeInTheDocument();
  });

  it('renders backend forbidden message for edit mutation error', async () => {
    const user = userEvent.setup();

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
    vi.mocked(useUpdatePost).mockReturnValue(
      createUseUpdatePostMock({
        isError: true,
        isIdle: false,
        status: 'error',
        error: {
          error: {
            code: 'forbidden',
            message: 'You cannot edit this post',
            details: {},
          },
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
            can_delete: false,
          },
          posts: [
            {
              id: 1,
              topic_id: 7,
              user_id: 1,
              body: 'Editable post',
              can_edit: true,
              can_delete: false,
            },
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

    await user.click(screen.getByRole('button', { name: 'Edit' }));

    expect(screen.getByText('You cannot edit this post')).toBeInTheDocument();
    expect(screen.queryByText('Please try again.')).not.toBeInTheDocument();
  });
});

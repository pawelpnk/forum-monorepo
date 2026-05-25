import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TopicsPage } from './TopicsPage';
import { useTopics } from '../../hooks/queries/topics/useTopics';
import { useCategories } from '../../hooks/queries/categories/useCategories';
import { useAuth } from '../../ui/auth/useAuth';
import { useCreateTopic } from '../../hooks/queries/topics/useCreateTopic';
import { useTopicCreationLimit } from '../../hooks/queries/topics/useTopicCreationLimit';
import { useDeleteTopic } from '../../hooks/queries/topics/useDeleteTopic';
import { useLocation, useParams } from '@tanstack/react-router';

const deleteTopicMutateMock = vi.fn();
const navigateMock = vi.fn();

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    to,
    params,
    className,
  }: {
    children: React.ReactNode;
    to: string;
    params?: Record<string, string>;
    className?: string;
  }) => (
    <a href={`${to}:${params?.topicId ?? ''}`} className={className}>
      {children}
    </a>
  ),
  useLocation: vi.fn(),
  useNavigate: () => navigateMock,
  useParams: vi.fn(),
}));

vi.mock('../../hooks/queries/topics/useTopics', () => ({
  useTopics: vi.fn(),
}));

vi.mock('../../hooks/queries/categories/useCategories', () => ({
  useCategories: vi.fn(),
}));

vi.mock('../../hooks/queries/topics/useCreateTopic', () => ({
  useCreateTopic: vi.fn(),
}));

vi.mock('../../hooks/queries/topics/useTopicCreationLimit', () => ({
  useTopicCreationLimit: vi.fn(),
}));

vi.mock('../../hooks/queries/topics/useDeleteTopic', () => ({
  useDeleteTopic: vi.fn(),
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

type UseTopicsReturn = ReturnType<typeof useTopics>;
type UseCategoriesReturn = ReturnType<typeof useCategories>;
type UseAuthReturn = ReturnType<typeof useAuth>;
type UseCreateTopicReturn = ReturnType<typeof useCreateTopic>;
type UseTopicCreationLimitReturn = ReturnType<typeof useTopicCreationLimit>;
type UseDeleteTopicReturn = ReturnType<typeof useDeleteTopic>;
type UseLocationReturn = ReturnType<typeof useLocation>;
type TopicsData = NonNullable<UseTopicsReturn['data']>;

function createTopicsData(
  topics: TopicsData['topics'] = [],
  pagination: Partial<TopicsData['pagination']> = {},
): TopicsData {
  return {
    topics,
    pagination: {
      page: 1,
      per_page: 20,
      total_pages: 1,
      total_count: topics.length,
      has_next_page: false,
      has_prev_page: false,
      ...pagination,
    },
  };
}

function createUseLocationMock(
  overrides: Partial<UseLocationReturn> = {},
): UseLocationReturn {
  return {
    hash: '',
    href: '/categories/3/topics',
    pathname: '/categories/3/topics',
    search: '',
    searchStr: '',
    state: undefined,
    ...overrides,
  } as UseLocationReturn;
}

function createUseTopicsMock(
  overrides: Partial<UseTopicsReturn> = {},
): UseTopicsReturn {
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
  } as UseTopicsReturn;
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

function createUseCreateTopicMock(
  overrides: Partial<UseCreateTopicReturn> = {},
): UseCreateTopicReturn {
  return {
    mutate: vi.fn(),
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
  } as UseCreateTopicReturn;
}

function createUseTopicCreationLimitMock(
  overrides: Partial<UseTopicCreationLimitReturn> = {},
): UseTopicCreationLimitReturn {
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
  } as UseTopicCreationLimitReturn;
}

function createUseDeleteTopicMock(
  overrides: Partial<UseDeleteTopicReturn> = {},
): UseDeleteTopicReturn {
  return {
    mutate: deleteTopicMutateMock,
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
  } as UseDeleteTopicReturn;
}

describe('TopicsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useLocation).mockReturnValue(createUseLocationMock());
    vi.mocked(useCreateTopic).mockReturnValue(createUseCreateTopicMock());
    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
    vi.mocked(useTopicCreationLimit).mockReturnValue(
      createUseTopicCreationLimitMock(),
    );
    vi.mocked(useDeleteTopic).mockReturnValue(createUseDeleteTopicMock());
  });

  it('renders invalid category id message when route param is not a number', () => {
    vi.mocked(useParams).mockReturnValue({ categoryId: 'abc' } as never);
    vi.mocked(useTopics).mockReturnValue(createUseTopicsMock());
    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [],
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<TopicsPage />);

    expect(screen.getByText('Invalid category id.')).toBeInTheDocument();
  });

  it('authenticated user sees NewTopicForm', () => {
    vi.mocked(useParams).mockReturnValue({ categoryId: '3' } as never);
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
    vi.mocked(useTopics).mockReturnValue(
      createUseTopicsMock({
        data: createTopicsData(),
        isSuccess: true,
        status: 'success',
      }),
    );
    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [{ id: 3, name: 'General' }],
        isSuccess: true,
        status: 'success',
      }),
    );
    vi.mocked(useTopicCreationLimit).mockReturnValue(
      createUseTopicCreationLimitMock({
        data: {
          limit: 3,
          used: 1,
          remaining: 2,
          unlimited: false,
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<TopicsPage />);

    expect(screen.getByText('Daily topic limit')).toBeInTheDocument();
    expect(
      screen.getByText('You can create 2 more topics today.'),
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText('Start a new topic...'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Create topic' }),
    ).toBeInTheDocument();
  });

  it('guest sees sign in notice', () => {
    vi.mocked(useParams).mockReturnValue({ categoryId: '3' } as never);
    vi.mocked(useTopics).mockReturnValue(
      createUseTopicsMock({
        data: createTopicsData(),
        isSuccess: true,
        status: 'success',
      }),
    );
    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [{ id: 3, name: 'General' }],
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<TopicsPage />);

    expect(useTopicCreationLimit).toHaveBeenCalledWith(false);
    expect(
      screen.getByText('Sign in to start a new topic.'),
    ).toBeInTheDocument();
    expect(
      screen.queryByPlaceholderText('Start a new topic...'),
    ).not.toBeInTheDocument();
  });

  it('renders NewTopicForm and empty state when authenticated user has no topics', () => {
    vi.mocked(useParams).mockReturnValue({ categoryId: '3' } as never);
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
    vi.mocked(useTopics).mockReturnValue(
      createUseTopicsMock({
        data: createTopicsData(),
        isSuccess: true,
        status: 'success',
      }),
    );
    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [{ id: 3, name: 'General' }],
        isSuccess: true,
        status: 'success',
      }),
    );
    vi.mocked(useTopicCreationLimit).mockReturnValue(
      createUseTopicCreationLimitMock({
        data: {
          limit: 3,
          used: 0,
          remaining: 3,
          unlimited: false,
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<TopicsPage />);

    expect(
      screen.getByPlaceholderText('Start a new topic...'),
    ).toBeInTheDocument();
    expect(screen.getByText('No topics yet.')).toBeInTheDocument();
  });

  it('renders topics and breadcrumbs when category has items', () => {
    vi.mocked(useParams).mockReturnValue({ categoryId: '3' } as never);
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
    vi.mocked(useTopics).mockReturnValue(
      createUseTopicsMock({
        data: createTopicsData([
          { id: 1, category_id: 3, title: 'Welcome', can_delete: false },
          { id: 2, category_id: 3, title: 'Announcements', can_delete: false },
        ]),
        isLoading: false,
        isSuccess: true,
        status: 'success',
      }),
    );
    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [{ id: 3, name: 'General' }],
        isSuccess: true,
        status: 'success',
      }),
    );
    vi.mocked(useTopicCreationLimit).mockReturnValue(
      createUseTopicCreationLimitMock({
        data: {
          limit: 3,
          used: 1,
          remaining: 2,
          unlimited: false,
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<TopicsPage />);

    expect(screen.getByRole('heading', { name: 'Topics' })).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText('Start a new topic...'),
    ).toBeInTheDocument();
    expect(screen.getByText('Welcome')).toBeInTheDocument();
    expect(screen.getByText('Announcements')).toBeInTheDocument();
    expect(screen.getByText('Categories')).toBeInTheDocument();
    expect(screen.getByText('General')).toBeInTheDocument();
    expect(screen.getAllByText('Topics').length).toBeGreaterThan(0);
  });

  it('authenticated user with remaining 0 sees limit reached message and no NewTopicForm', () => {
    vi.mocked(useParams).mockReturnValue({ categoryId: '3' } as never);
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
    vi.mocked(useTopics).mockReturnValue(
      createUseTopicsMock({
        data: createTopicsData(),
        isSuccess: true,
        status: 'success',
      }),
    );
    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [{ id: 3, name: 'General' }],
        isSuccess: true,
        status: 'success',
      }),
    );
    vi.mocked(useTopicCreationLimit).mockReturnValue(
      createUseTopicCreationLimitMock({
        data: {
          limit: 3,
          used: 3,
          remaining: 0,
          unlimited: false,
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<TopicsPage />);

    expect(screen.getByText('Daily topic limit reached')).toBeInTheDocument();
    expect(
      screen.getByText(
        'You have used all 3 topics available today. Come back tomorrow.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByPlaceholderText('Start a new topic...'),
    ).not.toBeInTheDocument();
  });

  it('admin user sees unlimited message and NewTopicForm', () => {
    vi.mocked(useParams).mockReturnValue({ categoryId: '3' } as never);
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
    vi.mocked(useTopics).mockReturnValue(
      createUseTopicsMock({
        data: createTopicsData(),
        isSuccess: true,
        status: 'success',
      }),
    );
    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [{ id: 3, name: 'General' }],
        isSuccess: true,
        status: 'success',
      }),
    );
    vi.mocked(useTopicCreationLimit).mockReturnValue(
      createUseTopicCreationLimitMock({
        data: {
          limit: null,
          used: null,
          remaining: null,
          unlimited: true,
        },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<TopicsPage />);

    expect(screen.getByText('Admin mode')).toBeInTheDocument();
    expect(
      screen.getByText('You can create unlimited topics.'),
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText('Start a new topic...'),
    ).toBeInTheDocument();
  });

  it('renders Delete button only when topic.can_delete is true', () => {
    vi.mocked(useParams).mockReturnValue({ categoryId: '3' } as never);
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
    vi.mocked(useTopics).mockReturnValue(
      createUseTopicsMock({
        data: createTopicsData([
          { id: 1, category_id: 3, title: 'Welcome', can_delete: true },
          { id: 2, category_id: 3, title: 'Announcements', can_delete: false },
        ]),
        isLoading: false,
        isSuccess: true,
        status: 'success',
      }),
    );
    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [{ id: 3, name: 'General' }],
        isSuccess: true,
        status: 'success',
      }),
    );
    vi.mocked(useTopicCreationLimit).mockReturnValue(
      createUseTopicCreationLimitMock({
        data: { limit: null, used: null, remaining: null, unlimited: true },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<TopicsPage />);

    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
  });

  it('clicking Delete with confirm true calls delete mutation', async () => {
    const user = userEvent.setup();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    vi.mocked(useParams).mockReturnValue({ categoryId: '3' } as never);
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
    vi.mocked(useTopics).mockReturnValue(
      createUseTopicsMock({
        data: createTopicsData([
          { id: 1, category_id: 3, title: 'Welcome', can_delete: true },
        ]),
        isLoading: false,
        isSuccess: true,
        status: 'success',
      }),
    );
    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [{ id: 3, name: 'General' }],
        isSuccess: true,
        status: 'success',
      }),
    );
    vi.mocked(useTopicCreationLimit).mockReturnValue(
      createUseTopicCreationLimitMock({
        data: { limit: null, used: null, remaining: null, unlimited: true },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<TopicsPage />);

    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(confirmSpy).toHaveBeenCalledWith('Delete this topic?');
    expect(deleteTopicMutateMock).toHaveBeenCalledWith(1);
  });

  it('clicking Delete with confirm false does not call mutation', async () => {
    const user = userEvent.setup();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);

    vi.mocked(useParams).mockReturnValue({ categoryId: '3' } as never);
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
    vi.mocked(useTopics).mockReturnValue(
      createUseTopicsMock({
        data: createTopicsData([
          { id: 1, category_id: 3, title: 'Welcome', can_delete: true },
        ]),
        isLoading: false,
        isSuccess: true,
        status: 'success',
      }),
    );
    vi.mocked(useCategories).mockReturnValue(
      createUseCategoriesMock({
        data: [{ id: 3, name: 'General' }],
        isSuccess: true,
        status: 'success',
      }),
    );
    vi.mocked(useTopicCreationLimit).mockReturnValue(
      createUseTopicCreationLimitMock({
        data: { limit: null, used: null, remaining: null, unlimited: true },
        isSuccess: true,
        status: 'success',
      }),
    );

    render(<TopicsPage />);

    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(confirmSpy).toHaveBeenCalledWith('Delete this topic?');
    expect(deleteTopicMutateMock).not.toHaveBeenCalled();
  });
});

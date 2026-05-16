import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, Topic } from '@forum/shared';
import { useCreateBookmark } from '../../hooks/queries/bookmarks/useCreateBookmark';
import { useDeleteBookmark } from '../../hooks/queries/bookmarks/useDeleteBookmark';
import { useCreateSubscription } from '../../hooks/queries/subscriptions/useCreateSubscription';
import { useDeleteSubscription } from '../../hooks/queries/subscriptions/useDeleteSubscription';
import { TopicHeader } from './TopicHeader';

type UseCreateBookmarkReturn = ReturnType<typeof useCreateBookmark>;
type UseDeleteBookmarkReturn = ReturnType<typeof useDeleteBookmark>;
type UseCreateSubscriptionReturn = ReturnType<typeof useCreateSubscription>;
type UseDeleteSubscriptionReturn = ReturnType<typeof useDeleteSubscription>;

const createBookmarkMutateMock = vi.fn();
const deleteBookmarkMutateMock = vi.fn();
const createSubscriptionMutateMock = vi.fn();
const deleteSubscriptionMutateMock = vi.fn();

vi.mock('../../hooks/queries/bookmarks/useCreateBookmark', () => ({
  useCreateBookmark: vi.fn(),
}));

vi.mock('../../hooks/queries/bookmarks/useDeleteBookmark', () => ({
  useDeleteBookmark: vi.fn(),
}));

vi.mock('../../hooks/queries/subscriptions/useCreateSubscription', () => ({
  useCreateSubscription: vi.fn(),
}));

vi.mock('../../hooks/queries/subscriptions/useDeleteSubscription', () => ({
  useDeleteSubscription: vi.fn(),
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

function createTopic(overrides: Partial<Topic> = {}): Topic {
  return {
    id: 7,
    title: 'Welcome',
    category_id: 3,
    can_delete: false,
    bookmarked: false,
    can_bookmark: true,
    subscribed: false,
    can_subscribe: true,
    ...overrides,
  };
}

function createMutationMock<T>(
  mutate: ReturnType<typeof vi.fn>,
  overrides: Partial<T> = {},
): T {
  return {
    mutate,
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
  } as T;
}

function renderHeader({
  isAuthenticated = true,
  topic = createTopic(),
}: {
  isAuthenticated?: boolean;
  topic?: Topic;
} = {}) {
  render(
    <TopicHeader
      categoryName="General"
      isAuthenticated={isAuthenticated}
      topic={topic}
    />,
  );
}

describe('TopicHeader', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useCreateBookmark).mockReturnValue(
      createMutationMock<UseCreateBookmarkReturn>(createBookmarkMutateMock),
    );
    vi.mocked(useDeleteBookmark).mockReturnValue(
      createMutationMock<UseDeleteBookmarkReturn>(deleteBookmarkMutateMock),
    );
    vi.mocked(useCreateSubscription).mockReturnValue(
      createMutationMock<UseCreateSubscriptionReturn>(
        createSubscriptionMutateMock,
      ),
    );
    vi.mocked(useDeleteSubscription).mockReturnValue(
      createMutationMock<UseDeleteSubscriptionReturn>(
        deleteSubscriptionMutateMock,
      ),
    );
  });

  it('renders breadcrumbs, title, and subtitle', () => {
    renderHeader();

    expect(screen.getByText('Categories')).toBeInTheDocument();
    expect(screen.getByText('General')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Posts' })).toBeInTheDocument();
    expect(screen.getAllByText('Welcome')).toHaveLength(2);
  });

  it('shows save and follow actions for authenticated users', async () => {
    const user = userEvent.setup();

    renderHeader();

    await user.click(screen.getByRole('button', { name: 'Save topic' }));
    await user.click(screen.getByRole('button', { name: 'Follow topic' }));

    expect(createBookmarkMutateMock).toHaveBeenCalledWith({
      bookmarkableType: 'Topic',
      bookmarkableId: 7,
    });
    expect(createSubscriptionMutateMock).toHaveBeenCalledWith({
      subscribableType: 'Topic',
      subscribableId: 7,
    });
  });

  it('renders saved and following states', async () => {
    const user = userEvent.setup();

    renderHeader({
      topic: createTopic({ bookmarked: true, subscribed: true }),
    });

    await user.click(screen.getByRole('button', { name: 'Saved' }));
    await user.click(screen.getByRole('button', { name: 'Following' }));

    expect(deleteBookmarkMutateMock).toHaveBeenCalledWith({
      bookmarkableType: 'Topic',
      bookmarkableId: 7,
    });
    expect(deleteSubscriptionMutateMock).toHaveBeenCalledWith({
      subscribableType: 'Topic',
      subscribableId: 7,
    });
  });

  it('hides topic actions for guests', () => {
    renderHeader({ isAuthenticated: false });

    expect(
      screen.queryByRole('button', { name: 'Save topic' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Follow topic' }),
    ).not.toBeInTheDocument();
  });

  it('renders action errors', () => {
    vi.mocked(useCreateBookmark).mockReturnValue(
      createMutationMock<UseCreateBookmarkReturn>(createBookmarkMutateMock, {
        error: {
          error: {
            code: 'forbidden',
            message: 'Bookmark limit reached',
            details: {},
          },
        } as ApiError,
      }),
    );

    renderHeader();

    expect(screen.getByText('Bookmark limit reached')).toBeInTheDocument();
  });
});

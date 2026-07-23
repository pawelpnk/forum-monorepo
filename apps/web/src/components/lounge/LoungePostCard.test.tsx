import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { LoungePost } from '@forum/shared';
import { LoungePostCard } from './LoungePostCard';
import { useUpdateLoungePost } from '../../hooks/queries/lounge/useUpdateLoungePost';
import { useDeleteLoungePost } from '../../hooks/queries/lounge/useDeleteLoungePost';
import { useToggleLoungePostReaction } from '../../hooks/queries/lounge/useToggleLoungePostReaction';
import { useLoungeReactionDetails } from '../../hooks/queries/lounge/useLoungeReactionDetails';
import { useCreateBookmark } from '../../hooks/queries/bookmarks/useCreateBookmark';
import { useDeleteBookmark } from '../../hooks/queries/bookmarks/useDeleteBookmark';
import { useCreateSubscription } from '../../hooks/queries/subscriptions/useCreateSubscription';
import { useDeleteSubscription } from '../../hooks/queries/subscriptions/useDeleteSubscription';

type UseUpdateLoungePostReturn = ReturnType<typeof useUpdateLoungePost>;
type UseDeleteLoungePostReturn = ReturnType<typeof useDeleteLoungePost>;
type UseToggleLoungePostReactionReturn = ReturnType<
  typeof useToggleLoungePostReaction
>;
type UseLoungeReactionDetailsReturn = ReturnType<
  typeof useLoungeReactionDetails
>;
type UseCreateBookmarkReturn = ReturnType<typeof useCreateBookmark>;
type UseDeleteBookmarkReturn = ReturnType<typeof useDeleteBookmark>;
type UseCreateSubscriptionReturn = ReturnType<typeof useCreateSubscription>;
type UseDeleteSubscriptionReturn = ReturnType<typeof useDeleteSubscription>;

const updatePostMutateMock = vi.fn();
const deletePostMutateMock = vi.fn();
const togglePostReactionMutateMock = vi.fn();
const createBookmarkMutateMock = vi.fn();
const deleteBookmarkMutateMock = vi.fn();
const createSubscriptionMutateMock = vi.fn();
const deleteSubscriptionMutateMock = vi.fn();

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    params,
    className,
  }: {
    children: ReactNode;
    params?: Record<string, string>;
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

vi.mock('./LoungePostRepliesSection', () => ({
  LoungePostRepliesSection: ({ post }: { post: { id: number } }) => (
    <div data-testid="lounge-post-replies-section">Replies {post.id}</div>
  ),
}));

vi.mock('../reports/ReportContentModal', () => ({
  ReportContentModal: ({ reportableId }: { reportableId: number }) => (
    <div role="dialog">Report lounge post {reportableId}</div>
  ),
}));

vi.mock('../../hooks/queries/lounge/useUpdateLoungePost', () => ({
  useUpdateLoungePost: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useDeleteLoungePost', () => ({
  useDeleteLoungePost: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useToggleLoungePostReaction', () => ({
  useToggleLoungePostReaction: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useLoungeReactionDetails', () => ({
  useLoungeReactionDetails: vi.fn(),
}));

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

function createReactionDetailsMock(): UseLoungeReactionDetailsReturn {
  return {
    data: { likes: [], dislikes: [] },
    error: null,
    isLoading: false,
    isError: false,
    isPending: false,
    isSuccess: true,
    status: 'success',
    fetchStatus: 'idle',
    refetch: vi.fn(),
  } as UseLoungeReactionDetailsReturn;
}

function createLoungePost(overrides: Partial<LoungePost> = {}): LoungePost {
  return {
    id: 7,
    body: 'First lounge post',
    created_at: '2026-05-09T10:00:00.000Z',
    author: {
      id: 1,
      username: 'alice',
      role: 'member',
    },
    mentioned_users: [],
    reaction_score: 0,
    my_reaction: null,
    can_react: true,
    can_edit: true,
    can_delete: true,
    bookmarked: false,
    can_bookmark: true,
    subscribed: false,
    can_subscribe: true,
    replies_count: 1,
    ...overrides,
  };
}

function renderCard(
  overrides: Partial<Parameters<typeof LoungePostCard>[0]> = {},
) {
  return render(
    <LoungePostCard
      isAuthenticated
      isHighlighted={false}
      post={createLoungePost()}
      targetElementId={null}
      targetLoungePostId={null}
      onTargetHandled={vi.fn()}
      {...overrides}
    />,
  );
}

describe('LoungePostCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useUpdateLoungePost).mockReturnValue(
      createMutationMock<UseUpdateLoungePostReturn>(updatePostMutateMock),
    );
    vi.mocked(useDeleteLoungePost).mockReturnValue(
      createMutationMock<UseDeleteLoungePostReturn>(deletePostMutateMock),
    );
    vi.mocked(useToggleLoungePostReaction).mockReturnValue(
      createMutationMock<UseToggleLoungePostReactionReturn>(
        togglePostReactionMutateMock,
      ),
    );
    vi.mocked(useLoungeReactionDetails).mockReturnValue(
      createReactionDetailsMock(),
    );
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

  it('renders highlighted class and composed content/actions/replies', () => {
    renderCard({ isHighlighted: true });

    expect(document.getElementById('lounge-post-7')).toHaveClass(
      'ring-amber-400',
    );
    expect(screen.getByText('First lounge post')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Save lounge post' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('lounge-post-replies-section')).toHaveTextContent(
      'Replies 7',
    );
  });

  it('toggles post edit mode and saves updated body', async () => {
    const user = userEvent.setup();

    updatePostMutateMock.mockImplementation(
      (_variables: unknown, options?: { onSuccess?: () => void }) => {
        options?.onSuccess?.();
      },
    );

    renderCard();

    await user.click(screen.getByRole('button', { name: 'Edit lounge post' }));

    expect(
      screen.getByRole('textbox', { name: 'Edit lounge post 7' }),
    ).toBeInTheDocument();

    await user.clear(
      screen.getByRole('textbox', { name: 'Edit lounge post 7' }),
    );
    await user.type(
      screen.getByRole('textbox', { name: 'Edit lounge post 7' }),
      'Updated lounge post',
    );
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(updatePostMutateMock).toHaveBeenCalledWith(
      { loungePostId: 7, body: 'Updated lounge post' },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
    expect(
      screen.queryByRole('textbox', { name: 'Edit lounge post 7' }),
    ).not.toBeInTheDocument();
  });

  it('calls post delete, bookmark, follow, and reaction mutations', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    renderCard();

    await user.click(screen.getByRole('button', { name: 'Save lounge post' }));
    await user.click(screen.getByRole('button', { name: 'Follow post' }));
    await user.click(screen.getByRole('button', { name: 'Like lounge post' }));
    await user.click(
      screen.getByRole('button', { name: 'Delete lounge post' }),
    );

    expect(createBookmarkMutateMock).toHaveBeenCalledWith({
      bookmarkableType: 'LoungePost',
      bookmarkableId: 7,
    });
    expect(createSubscriptionMutateMock).toHaveBeenCalledWith({
      subscribableType: 'LoungePost',
      subscribableId: 7,
    });
    expect(togglePostReactionMutateMock).toHaveBeenCalledWith({
      loungePostId: 7,
      kind: 'like',
    });
    expect(deletePostMutateMock).toHaveBeenCalledWith(7);
  });

  it('opens post reaction details for the post id', async () => {
    const user = userEvent.setup();

    renderCard({ post: createLoungePost({ id: 13 }) });

    await user.click(screen.getByRole('button', { name: 'View reactions' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(useLoungeReactionDetails).toHaveBeenCalledWith(
      { type: 'lounge_post', loungePostId: 13 },
      true,
    );
  });

  it('opens report modal when reporting is allowed', async () => {
    const user = userEvent.setup();

    renderCard({ post: createLoungePost({ can_report: true }) });

    await user.click(
      screen.getByRole('button', { name: 'Report lounge post' }),
    );

    expect(screen.getByRole('dialog')).toHaveTextContent(
      'Report lounge post 7',
    );
  });
});

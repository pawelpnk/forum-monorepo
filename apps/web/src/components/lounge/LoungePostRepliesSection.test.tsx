import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import type { LoungePost, LoungeReply } from '@forum/shared';
import { LoungePostRepliesSection } from './LoungePostRepliesSection';
import { useLoungeReplies } from '../../hooks/queries/lounge/useLoungeReplies';
import { useCreateLoungeReply } from '../../hooks/queries/lounge/useCreateLoungeReply';
import { useUpdateLoungeReply } from '../../hooks/queries/lounge/useUpdateLoungeReply';
import { useDeleteLoungeReply } from '../../hooks/queries/lounge/useDeleteLoungeReply';
import { useToggleLoungeReplyReaction } from '../../hooks/queries/lounge/useToggleLoungeReplyReaction';
import { useLoungeReactionDetails } from '../../hooks/queries/lounge/useLoungeReactionDetails';
import { useCreateBookmark } from '../../hooks/queries/bookmarks/useCreateBookmark';
import { useDeleteBookmark } from '../../hooks/queries/bookmarks/useDeleteBookmark';
import { useLoungeSubscriptionSeen } from '../../hooks/ui/lounge/useLoungeSubscriptionSeen';

type UseLoungeRepliesReturn = ReturnType<typeof useLoungeReplies>;
type UseCreateLoungeReplyReturn = ReturnType<typeof useCreateLoungeReply>;
type UseUpdateLoungeReplyReturn = ReturnType<typeof useUpdateLoungeReply>;
type UseDeleteLoungeReplyReturn = ReturnType<typeof useDeleteLoungeReply>;
type UseToggleLoungeReplyReactionReturn = ReturnType<
  typeof useToggleLoungeReplyReaction
>;
type UseLoungeReactionDetailsReturn = ReturnType<
  typeof useLoungeReactionDetails
>;
type UseCreateBookmarkReturn = ReturnType<typeof useCreateBookmark>;
type UseDeleteBookmarkReturn = ReturnType<typeof useDeleteBookmark>;

const createReplyMutateMock = vi.fn();
const updateReplyMutateMock = vi.fn();
const deleteReplyMutateMock = vi.fn();
const toggleReplyReactionMutateMock = vi.fn();
const createBookmarkMutateMock = vi.fn();
const deleteBookmarkMutateMock = vi.fn();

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

vi.mock('../../hooks/queries/lounge/useLoungeReplies', () => ({
  useLoungeReplies: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useCreateLoungeReply', () => ({
  useCreateLoungeReply: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useUpdateLoungeReply', () => ({
  useUpdateLoungeReply: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useDeleteLoungeReply', () => ({
  useDeleteLoungeReply: vi.fn(),
}));

vi.mock('../../hooks/queries/lounge/useToggleLoungeReplyReaction', () => ({
  useToggleLoungeReplyReaction: vi.fn(),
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

vi.mock('../../hooks/ui/lounge/useLoungeSubscriptionSeen', () => ({
  useLoungeSubscriptionSeen: vi.fn(),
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

function createLoungeReply(overrides: Partial<LoungeReply> = {}): LoungeReply {
  return {
    id: 10,
    lounge_post_id: 7,
    body: 'First reply',
    created_at: '2026-05-09T10:05:00.000Z',
    author: {
      id: 2,
      username: 'bob',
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
    ...overrides,
  };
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
    replies_count: 2,
    ...overrides,
  };
}

function createUseLoungeRepliesMock(
  overrides: Partial<UseLoungeRepliesReturn> = {},
): UseLoungeRepliesReturn {
  return {
    data: { replies: [] },
    error: null,
    isLoading: false,
    isError: false,
    isPending: false,
    isSuccess: true,
    status: 'success',
    fetchStatus: 'idle',
    refetch: vi.fn(),
    ...overrides,
  } as UseLoungeRepliesReturn;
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

function renderSection(
  overrides: Partial<Parameters<typeof LoungePostRepliesSection>[0]> = {},
) {
  return render(
    <LoungePostRepliesSection
      isAuthenticated
      post={createLoungePost()}
      targetElementId={null}
      targetLoungePostId={null}
      onTargetHandled={vi.fn()}
      {...overrides}
    />,
  );
}

describe('LoungePostRepliesSection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useLoungeReplies).mockReturnValue(createUseLoungeRepliesMock());
    vi.mocked(useCreateLoungeReply).mockReturnValue(
      createMutationMock<UseCreateLoungeReplyReturn>(createReplyMutateMock),
    );
    vi.mocked(useUpdateLoungeReply).mockReturnValue(
      createMutationMock<UseUpdateLoungeReplyReturn>(updateReplyMutateMock),
    );
    vi.mocked(useDeleteLoungeReply).mockReturnValue(
      createMutationMock<UseDeleteLoungeReplyReturn>(deleteReplyMutateMock),
    );
    vi.mocked(useToggleLoungeReplyReaction).mockReturnValue(
      createMutationMock<UseToggleLoungeReplyReactionReturn>(
        toggleReplyReactionMutateMock,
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
    vi.mocked(useLoungeSubscriptionSeen).mockReturnValue({
      markLoungePostSeen: vi.fn(),
    });
  });

  it('renders replies count and toggles show replies', async () => {
    const user = userEvent.setup();

    renderSection();

    expect(screen.getByText('Replies (2)')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Show 2 replies' }));

    expect(
      screen.getByRole('button', { name: 'Hide replies' }),
    ).toBeInTheDocument();
    expect(useLoungeReplies).toHaveBeenCalledWith(7, true);
  });

  it('uses the post id, replies count, and subscribed state from post', () => {
    renderSection({
      post: createLoungePost({
        id: 9,
        replies_count: 3,
        subscribed: true,
      }),
    });

    expect(screen.getByText('Replies (3)')).toBeInTheDocument();
    expect(useLoungeSubscriptionSeen).toHaveBeenCalledWith({
      isAuthenticated: true,
      loungePostId: 9,
      repliesExpanded: false,
      subscribed: true,
    });
  });

  it('shows Reply button for authenticated users', () => {
    renderSection();

    expect(screen.getByRole('button', { name: 'Reply' })).toBeInTheDocument();
  });

  it('shows sign-in notice for guests', () => {
    renderSection({ isAuthenticated: false });

    expect(screen.getByText('Sign in to reply.')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Reply' }),
    ).not.toBeInTheDocument();
  });

  it('creates a reply and expands replies after success', async () => {
    const user = userEvent.setup();

    createReplyMutateMock.mockImplementation(
      (_variables: unknown, options?: { onSuccess?: () => void }) => {
        options?.onSuccess?.();
      },
    );

    renderSection();

    await user.click(screen.getByRole('button', { name: 'Reply' }));
    await user.type(
      screen.getByRole('textbox', { name: 'Reply to lounge post 7' }),
      'Reply body',
    );
    await user.click(screen.getByRole('button', { name: 'Post reply' }));

    expect(createReplyMutateMock).toHaveBeenCalledWith(
      { loungePostId: 7, body: 'Reply body' },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
    expect(
      screen.queryByRole('textbox', { name: 'Reply to lounge post 7' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Hide replies' }),
    ).toBeInTheDocument();
  });

  it('edits, deletes, saves, and reacts to replies', async () => {
    const user = userEvent.setup();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    updateReplyMutateMock.mockImplementation(
      (_variables: unknown, options?: { onSuccess?: () => void }) => {
        options?.onSuccess?.();
      },
    );
    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({
        data: { replies: [createLoungeReply()] },
      }),
    );

    renderSection({ post: createLoungePost({ replies_count: 1 }) });

    await user.click(screen.getByRole('button', { name: 'Show 1 reply' }));
    await user.click(screen.getByRole('button', { name: 'Save reply' }));
    await user.click(screen.getByRole('button', { name: 'Like lounge reply' }));
    await user.click(screen.getByRole('button', { name: 'Edit reply' }));
    await user.clear(
      screen.getByRole('textbox', { name: 'Edit lounge reply 10' }),
    );
    await user.type(
      screen.getByRole('textbox', { name: 'Edit lounge reply 10' }),
      'Updated reply',
    );
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await user.click(screen.getByRole('button', { name: 'Delete reply' }));

    expect(createBookmarkMutateMock).toHaveBeenCalledWith({
      bookmarkableType: 'LoungeReply',
      bookmarkableId: 10,
    });
    expect(toggleReplyReactionMutateMock).toHaveBeenCalledWith({
      loungePostId: 7,
      replyId: 10,
      kind: 'like',
    });
    expect(updateReplyMutateMock).toHaveBeenCalledWith(
      { loungePostId: 7, replyId: 10, body: 'Updated reply' },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
    expect(deleteReplyMutateMock).toHaveBeenCalledWith({
      loungePostId: 7,
      replyId: 10,
    });
  });
});

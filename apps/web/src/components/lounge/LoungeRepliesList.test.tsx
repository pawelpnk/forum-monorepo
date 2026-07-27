import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, LoungePost, LoungeReply } from '@forum/shared';
import type { ReactNode } from 'react';
import { LoungeRepliesList } from './LoungeRepliesList';
import { useLoungeReplies } from '../../hooks/queries/lounge/useLoungeReplies';
import { useUpdateLoungeReply } from '../../hooks/queries/lounge/useUpdateLoungeReply';
import { useDeleteLoungeReply } from '../../hooks/queries/lounge/useDeleteLoungeReply';
import { useToggleLoungeReplyReaction } from '../../hooks/queries/lounge/useToggleLoungeReplyReaction';
import { useLoungeReactionDetails } from '../../hooks/queries/lounge/useLoungeReactionDetails';
import { useCreateBookmark } from '../../hooks/queries/bookmarks/useCreateBookmark';
import { useDeleteBookmark } from '../../hooks/queries/bookmarks/useDeleteBookmark';

type UseLoungeRepliesReturn = ReturnType<typeof useLoungeReplies>;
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

const scrollIntoViewMock = vi.fn();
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

vi.mock('../reports/ReportContentModal', () => ({
  ReportContentModal: ({ reportableId }: { reportableId: number }) => (
    <div role="dialog">Report reply {reportableId}</div>
  ),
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
    can_edit: false,
    can_delete: false,
    bookmarked: false,
    can_bookmark: false,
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
    replies_count: 1,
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

function renderList(
  overrides: Partial<Parameters<typeof LoungeRepliesList>[0]> = {},
) {
  return render(
    <LoungeRepliesList
      expanded
      post={createLoungePost()}
      targetElementId={null}
      onTargetHandled={vi.fn()}
      {...overrides}
    />,
  );
}

describe('LoungeRepliesList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    updateReplyMutateMock.mockReset();
    deleteReplyMutateMock.mockReset();
    toggleReplyReactionMutateMock.mockReset();
    createBookmarkMutateMock.mockReset();
    deleteBookmarkMutateMock.mockReset();
    vi.useRealTimers();
    HTMLElement.prototype.scrollIntoView = scrollIntoViewMock;
    vi.spyOn(window, 'confirm').mockReturnValue(true);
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
    vi.mocked(useLoungeReplies).mockReturnValue(createUseLoungeRepliesMock());
  });

  it('renders nothing when collapsed', () => {
    renderList({ expanded: false });

    expect(screen.queryByText('No replies yet.')).not.toBeInTheDocument();
    expect(useLoungeReplies).toHaveBeenCalledWith(7, false);
  });

  it('renders loading, error, and empty states', () => {
    const error: ApiError = {
      error: {
        code: 'not_found',
        message: 'Replies failed',
        details: {},
      },
    };

    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({ isLoading: true }),
    );
    const { rerender } = renderList();

    expect(screen.getByText('Loading replies...')).toBeInTheDocument();

    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({ data: undefined, error }),
    );
    rerender(
      <LoungeRepliesList
        expanded
        post={createLoungePost()}
        targetElementId={null}
        onTargetHandled={vi.fn()}
      />,
    );

    expect(screen.getByText('Replies failed')).toBeInTheDocument();

    vi.mocked(useLoungeReplies).mockReturnValue(createUseLoungeRepliesMock());
    rerender(
      <LoungeRepliesList
        expanded
        post={createLoungePost()}
        targetElementId={null}
        onTargetHandled={vi.fn()}
      />,
    );

    expect(screen.getByText('No replies yet.')).toBeInTheDocument();
  });

  it('renders replies and highlights target replies', () => {
    vi.useFakeTimers();
    const onTargetHandled = vi.fn();
    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({
        data: { replies: [createLoungeReply()] },
      }),
    );

    renderList({
      onTargetHandled,
      targetElementId: 'lounge-reply-10',
    });

    expect(screen.getByText('First reply')).toBeInTheDocument();
    expect(document.getElementById('lounge-reply-10')).toHaveClass(
      'ring-amber-400',
    );
    expect(scrollIntoViewMock).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'start',
    });

    act(() => {
      vi.advanceTimersByTime(2500);
    });

    expect(onTargetHandled).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('renders reply author, body, mentions, timestamp, and reaction controls', () => {
    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({
        data: {
          replies: [
            createLoungeReply({
              body: 'Hello @alice',
              mentioned_users: [{ id: 1, username: 'alice' }],
              reaction_score: 2,
            }),
          ],
        },
      }),
    );

    renderList();

    expect(screen.getByRole('link', { name: 'bob' })).toHaveAttribute(
      'href',
      '/users/bob',
    );
    expect(screen.getByRole('link', { name: '@alice' })).toHaveAttribute(
      'href',
      '/users/alice',
    );
    expect(
      document.querySelector('time[datetime="2026-05-09T10:05:00.000Z"]'),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText('Lounge reply reaction score'),
    ).toHaveTextContent(/^2$/);
    expect(screen.queryByText('Reply #10')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'View reactions' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Like lounge reply' }),
    ).toBeInTheDocument();
  });

  it('edits, deletes, bookmarks, and reacts to replies', async () => {
    const user = userEvent.setup();

    updateReplyMutateMock.mockImplementation(
      (_variables: unknown, options?: { onSuccess?: () => void }) => {
        options?.onSuccess?.();
      },
    );
    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({
        data: {
          replies: [
            createLoungeReply({
              can_bookmark: true,
              can_edit: true,
              can_delete: true,
            }),
          ],
        },
      }),
    );

    renderList();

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

  it('removes a reply bookmark when the reply is already bookmarked', async () => {
    const user = userEvent.setup();

    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({
        data: {
          replies: [
            createLoungeReply({
              bookmarked: true,
              can_bookmark: true,
            }),
          ],
        },
      }),
    );

    renderList();

    await user.click(screen.getByRole('button', { name: 'Remove bookmark' }));

    expect(deleteBookmarkMutateMock).toHaveBeenCalledWith({
      bookmarkableType: 'LoungeReply',
      bookmarkableId: 10,
    });
  });

  it('keeps edit state until save succeeds and clears it on cancel', async () => {
    const user = userEvent.setup();

    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({
        data: {
          replies: [createLoungeReply({ can_edit: true })],
        },
      }),
    );

    renderList();

    await user.click(screen.getByRole('button', { name: 'Edit reply' }));
    await user.clear(
      screen.getByRole('textbox', { name: 'Edit lounge reply 10' }),
    );
    await user.type(
      screen.getByRole('textbox', { name: 'Edit lounge reply 10' }),
      'Draft that stays',
    );
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(
      screen.getByRole('textbox', { name: 'Edit lounge reply 10' }),
    ).toHaveValue('Draft that stays');

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(
      screen.queryByRole('textbox', { name: 'Edit lounge reply 10' }),
    ).not.toBeInTheDocument();
  });

  it('renders moderation actions conditionally', () => {
    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({
        data: {
          replies: [
            createLoungeReply({
              can_bookmark: false,
              can_edit: false,
              can_delete: false,
            }),
          ],
        },
      }),
    );

    renderList();

    expect(
      screen.queryByRole('button', { name: 'Save reply' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Edit reply' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Delete reply' }),
    ).not.toBeInTheDocument();
  });

  it('opens reply reaction details for the lounge post and reply ids', async () => {
    const user = userEvent.setup();

    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({
        data: {
          replies: [createLoungeReply({ id: 12, lounge_post_id: 9 })],
        },
      }),
    );

    renderList({ post: createLoungePost({ id: 9 }) });

    await user.click(screen.getByRole('button', { name: 'View reactions' }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(useLoungeReactionDetails).toHaveBeenCalledWith(
      { type: 'lounge_reply', loungePostId: 9, replyId: 12 },
      true,
    );
  });

  it('opens report modal when reporting is allowed', async () => {
    const user = userEvent.setup();

    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({
        data: {
          replies: [createLoungeReply({ can_report: true })],
        },
      }),
    );

    renderList();

    await user.click(screen.getByRole('button', { name: 'Report reply' }));

    expect(screen.getByRole('dialog')).toHaveTextContent('Report reply 10');
  });

  it('passes reaction pending and error state to reply reaction controls', () => {
    const error: ApiError = {
      error: {
        code: 'validation_error',
        message: 'Reaction failed',
        details: {},
      },
    };

    vi.mocked(useToggleLoungeReplyReaction).mockReturnValue(
      createMutationMock<UseToggleLoungeReplyReactionReturn>(
        toggleReplyReactionMutateMock,
        {
          error,
          isPending: true,
        },
      ),
    );
    vi.mocked(useLoungeReplies).mockReturnValue(
      createUseLoungeRepliesMock({
        data: { replies: [createLoungeReply()] },
      }),
    );

    renderList();

    expect(
      screen.getByRole('button', { name: 'Like lounge reply' }),
    ).toBeDisabled();
    expect(screen.getByText('Reaction failed')).toBeInTheDocument();
  });
});

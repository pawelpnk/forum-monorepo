import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, LoungeReply } from '@forum/shared';
import type { ReactNode } from 'react';
import { LoungeRepliesList } from './LoungeRepliesList';
import { useLoungeReplies } from '../../hooks/queries/lounge/useLoungeReplies';
import { useLoungeReplyReactionDetails } from '../../hooks/queries/lounge/useLoungeReplyReactionDetails';

type UseLoungeRepliesReturn = ReturnType<typeof useLoungeReplies>;
type UseLoungeReplyReactionDetailsReturn = ReturnType<
  typeof useLoungeReplyReactionDetails
>;

const scrollIntoViewMock = vi.fn();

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

vi.mock('../../hooks/queries/lounge/useLoungeReplyReactionDetails', () => ({
  useLoungeReplyReactionDetails: vi.fn(),
}));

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

function createReactionDetailsMock(): UseLoungeReplyReactionDetailsReturn {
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
  } as UseLoungeReplyReactionDetailsReturn;
}

function renderList(
  overrides: Partial<Parameters<typeof LoungeRepliesList>[0]> = {},
) {
  return render(
    <LoungeRepliesList
      bookmarkPending={false}
      deletePending={false}
      draftBody=""
      editingReplyId={null}
      expanded
      loungePostId={7}
      reactionError={null}
      reactionPending={false}
      targetElementId={null}
      updatePending={false}
      onCancelEditing={vi.fn()}
      onDeleteReply={vi.fn()}
      onDraftBodyChange={vi.fn()}
      onSaveReply={vi.fn()}
      onStartEditingReply={vi.fn()}
      onTargetHandled={vi.fn()}
      onToggleBookmark={vi.fn()}
      onToggleReplyReaction={vi.fn()}
      {...overrides}
    />,
  );
}

describe('LoungeRepliesList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useRealTimers();
    HTMLElement.prototype.scrollIntoView = scrollIntoViewMock;
    vi.mocked(useLoungeReplyReactionDetails).mockReturnValue(
      createReactionDetailsMock(),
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
        bookmarkPending={false}
        deletePending={false}
        draftBody=""
        editingReplyId={null}
        expanded
        loungePostId={7}
        reactionError={null}
        reactionPending={false}
        targetElementId={null}
        updatePending={false}
        onCancelEditing={vi.fn()}
        onDeleteReply={vi.fn()}
        onDraftBodyChange={vi.fn()}
        onSaveReply={vi.fn()}
        onStartEditingReply={vi.fn()}
        onTargetHandled={vi.fn()}
        onToggleBookmark={vi.fn()}
        onToggleReplyReaction={vi.fn()}
      />,
    );

    expect(screen.getByText('Replies failed')).toBeInTheDocument();

    vi.mocked(useLoungeReplies).mockReturnValue(createUseLoungeRepliesMock());
    rerender(
      <LoungeRepliesList
        bookmarkPending={false}
        deletePending={false}
        draftBody=""
        editingReplyId={null}
        expanded
        loungePostId={7}
        reactionError={null}
        reactionPending={false}
        targetElementId={null}
        updatePending={false}
        onCancelEditing={vi.fn()}
        onDeleteReply={vi.fn()}
        onDraftBodyChange={vi.fn()}
        onSaveReply={vi.fn()}
        onStartEditingReply={vi.fn()}
        onTargetHandled={vi.fn()}
        onToggleBookmark={vi.fn()}
        onToggleReplyReaction={vi.fn()}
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
});

import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { LoungeReply } from '@forum/shared';
import { LoungeReplyItem } from './LoungeReplyItem';
import { useLoungeReplyReactionDetails } from '../../hooks/queries/lounge/useLoungeReplyReactionDetails';

type UseLoungeReplyReactionDetailsReturn = ReturnType<
  typeof useLoungeReplyReactionDetails
>;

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

vi.mock('../../hooks/queries/lounge/useLoungeReplyReactionDetails', () => ({
  useLoungeReplyReactionDetails: vi.fn(),
}));

vi.mock('../reports/ReportContentModal', () => ({
  ReportContentModal: ({ reportableId }: { reportableId: number }) => (
    <div role="dialog">Report reply {reportableId}</div>
  ),
}));

function createLoungeReply(overrides: Partial<LoungeReply> = {}): LoungeReply {
  return {
    id: 10,
    lounge_post_id: 7,
    body: 'Hello @alice',
    created_at: '2026-05-09T10:05:00.000Z',
    author: {
      id: 2,
      username: 'bob',
      role: 'member',
    },
    mentioned_users: [{ id: 1, username: 'alice' }],
    reaction_score: 2,
    my_reaction: null,
    can_react: true,
    can_edit: true,
    can_delete: true,
    bookmarked: false,
    can_bookmark: true,
    ...overrides,
  };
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

function renderItem(
  overrides: Partial<Parameters<typeof LoungeReplyItem>[0]> = {},
) {
  return render(
    <LoungeReplyItem
      bookmarkPending={false}
      deletePending={false}
      draftBody="Edited reply"
      isEditing={false}
      isHighlighted={false}
      loungePostId={7}
      reactionError={null}
      reactionPending={false}
      reply={createLoungeReply()}
      updatePending={false}
      onCancelEditing={vi.fn()}
      onDelete={vi.fn()}
      onDraftBodyChange={vi.fn()}
      onSave={vi.fn()}
      onStartEditing={vi.fn()}
      onToggleBookmark={vi.fn()}
      onToggleReaction={vi.fn()}
      {...overrides}
    />,
  );
}

describe('LoungeReplyItem', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useLoungeReplyReactionDetails).mockReturnValue(
      createReactionDetailsMock(),
    );
  });

  it('renders reply author, body, and reaction controls without technical ids', () => {
    renderItem();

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
    ).toHaveTextContent('Score 2');
    expect(screen.queryByText('Reply #10')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'View reactions' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Like lounge reply' }),
    ).toBeInTheDocument();
  });

  it('renders bookmark, edit, and delete actions conditionally', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    const onStartEditing = vi.fn();
    const onToggleBookmark = vi.fn();
    const reply = createLoungeReply();

    const { rerender } = renderItem({
      onDelete,
      onStartEditing,
      onToggleBookmark,
      reply,
    });

    await user.click(screen.getByRole('button', { name: 'Save reply' }));
    await user.click(screen.getByRole('button', { name: 'Edit reply' }));
    await user.click(screen.getByRole('button', { name: 'Delete reply' }));

    expect(onToggleBookmark).toHaveBeenCalledWith('LoungeReply', 10, false);
    expect(onStartEditing).toHaveBeenCalledWith(reply);
    expect(onDelete).toHaveBeenCalledWith(7, 10);

    rerender(
      <LoungeReplyItem
        bookmarkPending={false}
        deletePending={false}
        draftBody="Edited reply"
        isEditing={false}
        isHighlighted={false}
        loungePostId={7}
        reactionError={null}
        reactionPending={false}
        reply={createLoungeReply({
          can_bookmark: false,
          can_edit: false,
          can_delete: false,
        })}
        updatePending={false}
        onCancelEditing={vi.fn()}
        onDelete={vi.fn()}
        onDraftBodyChange={vi.fn()}
        onSave={vi.fn()}
        onStartEditing={vi.fn()}
        onToggleBookmark={vi.fn()}
        onToggleReaction={vi.fn()}
      />,
    );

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

  it('renders edit form and save/cancel callbacks in edit mode', async () => {
    const user = userEvent.setup();
    const onCancelEditing = vi.fn();
    const onSave = vi.fn();
    const onDraftBodyChange = vi.fn();

    renderItem({
      isEditing: true,
      onCancelEditing,
      onDraftBodyChange,
      onSave,
    });

    await user.type(
      screen.getByRole('textbox', { name: 'Edit lounge reply 10' }),
      '!',
    );
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onDraftBodyChange).toHaveBeenCalledWith('Edited reply!');
    expect(onSave).toHaveBeenCalledWith(7, 10);
    expect(onCancelEditing).toHaveBeenCalledTimes(1);
  });

  it('opens report modal when reporting is allowed', async () => {
    const user = userEvent.setup();

    renderItem({ reply: createLoungeReply({ can_report: true }) });

    await user.click(screen.getByRole('button', { name: 'Report reply' }));

    expect(screen.getByRole('dialog')).toHaveTextContent('Report reply 10');
  });
});

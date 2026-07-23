import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, ReactionDetails } from '@forum/shared';
import { useLoungeReactionDetails } from '../../hooks/queries/lounge/useLoungeReactionDetails';
import { LoungeReactionControls } from './LoungeReactionControls';

type UseLoungeReactionDetailsReturn = ReturnType<
  typeof useLoungeReactionDetails
>;

const reactionDetails: ReactionDetails = {
  likes: [{ id: 1, username: 'alice' }],
  dislikes: [{ id: 2, username: 'bob' }],
};

const apiError: ApiError = {
  error: {
    code: 'not_found',
    message: 'Reaction details not found',
    details: {},
  },
};

vi.mock('../../hooks/queries/lounge/useLoungeReactionDetails', () => ({
  useLoungeReactionDetails: vi.fn(),
}));

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    params,
  }: {
    children: ReactNode;
    params: { username: string };
  }) => <a href={`/users/${params.username}`}>{children}</a>,
}));

function reactionDetailsMock(
  overrides: Partial<UseLoungeReactionDetailsReturn> = {},
): UseLoungeReactionDetailsReturn {
  return {
    data: undefined,
    isLoading: false,
    error: null,
    ...overrides,
  } as UseLoungeReactionDetailsReturn;
}

function renderControls(
  overrides: Partial<Parameters<typeof LoungeReactionControls>[0]> = {},
) {
  const props = {
    label: 'lounge post' as const,
    reactionable: {
      reaction_score: 2,
      my_reaction: null,
      can_react: true,
    },
    isPending: false,
    error: null,
    onReact: vi.fn(),
    detailsTarget: { type: 'lounge_post' as const, loungePostId: 7 },
    ...overrides,
  };

  return {
    ...render(<LoungeReactionControls {...props} />),
    props,
  };
}

describe('LoungeReactionControls', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useLoungeReactionDetails).mockReturnValue(reactionDetailsMock());
  });

  it('keeps the details query disabled while the modal is closed', () => {
    const target = { type: 'lounge_post' as const, loungePostId: 7 };

    renderControls({ detailsTarget: target });

    expect(useLoungeReactionDetails).toHaveBeenCalledWith(target, false);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens post reaction details for the post target', async () => {
    const user = userEvent.setup();
    const target = { type: 'lounge_post' as const, loungePostId: 7 };

    renderControls({ detailsTarget: target });

    await user.click(screen.getByRole('button', { name: 'View reactions' }));

    expect(useLoungeReactionDetails).toHaveBeenCalledWith(target, true);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('opens reply reaction details for the reply target', async () => {
    const user = userEvent.setup();
    const target = {
      type: 'lounge_reply' as const,
      loungePostId: 7,
      replyId: 5,
    };

    renderControls({
      label: 'lounge reply',
      detailsTarget: target,
    });

    await user.click(screen.getByRole('button', { name: 'View reactions' }));

    expect(useLoungeReactionDetails).toHaveBeenCalledWith(target, true);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('passes loading, error, and data states to the shared modal', async () => {
    const user = userEvent.setup();
    const { rerender } = renderControls();

    vi.mocked(useLoungeReactionDetails).mockReturnValue(
      reactionDetailsMock({ isLoading: true }),
    );
    await user.click(screen.getByRole('button', { name: 'View reactions' }));

    expect(screen.getByText('Loading reactions...')).toBeInTheDocument();

    vi.mocked(useLoungeReactionDetails).mockReturnValue(
      reactionDetailsMock({ error: apiError }),
    );
    rerender(
      <LoungeReactionControls
        label="lounge post"
        reactionable={{
          reaction_score: 2,
          my_reaction: null,
          can_react: true,
        }}
        isPending={false}
        error={null}
        onReact={vi.fn()}
        detailsTarget={{ type: 'lounge_post', loungePostId: 7 }}
      />,
    );

    expect(screen.getByText('Reaction details not found')).toBeInTheDocument();

    vi.mocked(useLoungeReactionDetails).mockReturnValue(
      reactionDetailsMock({ data: reactionDetails }),
    );
    rerender(
      <LoungeReactionControls
        label="lounge post"
        reactionable={{
          reaction_score: 2,
          my_reaction: null,
          can_react: true,
        }}
        isPending={false}
        error={null}
        onReact={vi.fn()}
        detailsTarget={{ type: 'lounge_post', loungePostId: 7 }}
      />,
    );

    expect(screen.getByRole('link', { name: 'alice' })).toHaveAttribute(
      'href',
      '/users/alice',
    );
    expect(screen.getByRole('link', { name: 'bob' })).toHaveAttribute(
      'href',
      '/users/bob',
    );
  });

  it('calls onReact with the selected reaction kind', async () => {
    const user = userEvent.setup();
    const onReact = vi.fn();

    renderControls({ onReact });

    await user.click(screen.getByRole('button', { name: 'Like lounge post' }));
    await user.click(
      screen.getByRole('button', { name: 'Dislike lounge post' }),
    );

    expect(onReact).toHaveBeenCalledWith('like');
    expect(onReact).toHaveBeenCalledWith('dislike');
  });
});

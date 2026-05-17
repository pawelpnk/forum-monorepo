import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useLoungeReplyReactionDetails } from '../../hooks/queries/lounge/useLoungeReplyReactionDetails';
import { LoungeReplyReactionDetailsModal } from './LoungeReplyReactionDetailsModal';

type UseLoungeReplyReactionDetailsReturn = ReturnType<
  typeof useLoungeReplyReactionDetails
>;

vi.mock('../../hooks/queries/lounge/useLoungeReplyReactionDetails', () => ({
  useLoungeReplyReactionDetails: vi.fn(),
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

function createUseReactionDetailsMock(
  overrides: Partial<UseLoungeReplyReactionDetailsReturn> = {},
): UseLoungeReplyReactionDetailsReturn {
  return {
    data: {
      likes: [{ id: 1, username: 'alice' }],
      dislikes: [],
    },
    error: null,
    isLoading: false,
    isError: false,
    isPending: false,
    isSuccess: true,
    status: 'success',
    fetchStatus: 'idle',
    refetch: vi.fn(),
    ...overrides,
  } as UseLoungeReplyReactionDetailsReturn;
}

describe('LoungeReplyReactionDetailsModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useLoungeReplyReactionDetails).mockReturnValue(
      createUseReactionDetailsMock(),
    );
  });

  it('does not render when closed and disables the query', () => {
    render(
      <LoungeReplyReactionDetailsModal
        loungePostId={7}
        replyId={5}
        open={false}
        onClose={vi.fn()}
      />,
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(useLoungeReplyReactionDetails).toHaveBeenCalledWith(7, 5, false);
  });

  it('renders reaction details when open', () => {
    render(
      <LoungeReplyReactionDetailsModal
        loungePostId={7}
        replyId={5}
        open={true}
        onClose={vi.fn()}
      />,
    );

    expect(useLoungeReplyReactionDetails).toHaveBeenCalledWith(7, 5, true);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'alice' })).toHaveAttribute(
      'href',
      '/users/alice',
    );
  });
});

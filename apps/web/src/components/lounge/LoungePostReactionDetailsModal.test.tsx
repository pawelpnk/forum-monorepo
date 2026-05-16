import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useLoungePostReactionDetails } from '../../hooks/queries/lounge/useLoungePostReactionDetails';
import { LoungePostReactionDetailsModal } from './LoungePostReactionDetailsModal';

type UseLoungePostReactionDetailsReturn = ReturnType<
  typeof useLoungePostReactionDetails
>;

vi.mock('../../hooks/queries/lounge/useLoungePostReactionDetails', () => ({
  useLoungePostReactionDetails: vi.fn(),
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
  overrides: Partial<UseLoungePostReactionDetailsReturn> = {},
): UseLoungePostReactionDetailsReturn {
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
  } as UseLoungePostReactionDetailsReturn;
}

describe('LoungePostReactionDetailsModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useLoungePostReactionDetails).mockReturnValue(
      createUseReactionDetailsMock(),
    );
  });

  it('does not render when closed and disables the query', () => {
    render(
      <LoungePostReactionDetailsModal
        loungePostId={7}
        open={false}
        onClose={vi.fn()}
      />,
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(useLoungePostReactionDetails).toHaveBeenCalledWith(7, false);
  });

  it('renders reaction details when open', () => {
    render(
      <LoungePostReactionDetailsModal
        loungePostId={7}
        open={true}
        onClose={vi.fn()}
      />,
    );

    expect(useLoungePostReactionDetails).toHaveBeenCalledWith(7, true);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'alice' })).toHaveAttribute(
      'href',
      '/users/alice',
    );
  });
});

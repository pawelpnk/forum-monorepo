import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { ApiError, ReactionDetails } from '@forum/shared';
import { ReactionDetailsModal } from './ReactionDetailsModal';

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    params,
  }: {
    children: ReactNode;
    params: { username: string };
  }) => <a href={`/users/${params.username}`}>{children}</a>,
}));

const reactionDetails: ReactionDetails = {
  likes: [
    { id: 1, username: 'alice' },
    { id: 2, username: 'carol' },
  ],
  dislikes: [{ id: 3, username: 'bob' }],
};

const emptyReactionDetails: ReactionDetails = {
  likes: [],
  dislikes: [],
};

const apiError: ApiError = {
  error: {
    code: 'not_found',
    message: 'Reaction details not found',
    details: {},
  },
};

function renderModal({
  open = true,
  onClose = vi.fn(),
  title = 'Reactions',
  data = reactionDetails,
  isLoading = false,
  error = null,
}: {
  open?: boolean;
  onClose?: () => void;
  title?: string;
  data?: ReactionDetails | undefined;
  isLoading?: boolean;
  error?: ApiError | null;
} = {}) {
  return render(
    <ReactionDetailsModal
      open={open}
      onClose={onClose}
      title={title}
      data={data}
      isLoading={isLoading}
      error={error}
    />,
  );
}

describe('ReactionDetailsModal', () => {
  it('does not render when open is false', () => {
    renderModal({ open: false });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders modal title', () => {
    renderModal({ title: 'Post reactions' });

    expect(
      screen.getByRole('dialog', { name: 'Post reactions' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Post reactions' }),
    ).toBeInTheDocument();
  });

  it('renders loading state', () => {
    renderModal({ data: undefined, isLoading: true });

    expect(screen.getByText('Loading reactions...')).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Likes' }),
    ).not.toBeInTheDocument();
  });

  it('renders ErrorState on error', () => {
    renderModal({ data: undefined, error: apiError });

    expect(screen.getByText('Not found')).toBeInTheDocument();
    expect(screen.getByText('Reaction details not found')).toBeInTheDocument();
  });

  it('renders likes list', () => {
    renderModal();

    expect(screen.getByRole('heading', { name: 'Likes' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'alice' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'carol' })).toBeInTheDocument();
  });

  it('renders dislikes list', () => {
    renderModal();

    expect(
      screen.getByRole('heading', { name: 'Dislikes' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'bob' })).toBeInTheDocument();
  });

  it('renders empty likes state', () => {
    renderModal({ data: emptyReactionDetails });

    expect(screen.getByText('No likes yet.')).toBeInTheDocument();
  });

  it('renders empty dislikes state', () => {
    renderModal({ data: emptyReactionDetails });

    expect(screen.getByText('No dislikes yet.')).toBeInTheDocument();
  });

  it('calls onClose from the close button', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    renderModal({ onClose });

    await user.click(
      screen.getByRole('button', { name: 'Close reactions modal' }),
    );

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('renders user links to profiles', () => {
    renderModal();

    expect(screen.getByRole('link', { name: 'alice' })).toHaveAttribute(
      'href',
      '/users/alice',
    );
    expect(screen.getByRole('link', { name: 'bob' })).toHaveAttribute(
      'href',
      '/users/bob',
    );
  });
});

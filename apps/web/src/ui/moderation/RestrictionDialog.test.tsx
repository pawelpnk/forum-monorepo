import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { RestrictionNotice } from '../../utils/moderation/restrictions';
import { RestrictionDialog } from './RestrictionDialog';

const notice: RestrictionNotice = {
  kind: 'posting_ban',
  reason: 'Spam',
  expires_at: null,
  permanent: true,
  blocked_areas: ['forum', 'messaging'],
};

describe('RestrictionDialog', () => {
  it('renders title and message', () => {
    render(
      <RestrictionDialog
        notice={notice}
        title="Posting restricted"
        message="Writing is restricted."
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText('Posting restricted')).toBeInTheDocument();
    expect(screen.getByText('Writing is restricted.')).toBeInTheDocument();
  });

  it('renders blocked areas', () => {
    render(
      <RestrictionDialog
        notice={notice}
        title="Posting restricted"
        message="Writing is restricted."
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText('Forum, Messaging')).toBeInTheDocument();
  });

  it('renders all account access when there are no areas', () => {
    render(
      <RestrictionDialog
        notice={{ ...notice, blocked_areas: [] }}
        title="Account banned"
        message="You cannot sign in."
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText('All account access')).toBeInTheDocument();
  });

  it('renders permanent expiration', () => {
    render(
      <RestrictionDialog
        notice={notice}
        title="Posting restricted"
        message="Writing is restricted."
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText('Permanent')).toBeInTheDocument();
  });

  it('renders reason', () => {
    render(
      <RestrictionDialog
        notice={notice}
        title="Posting restricted"
        message="Writing is restricted."
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText('Spam')).toBeInTheDocument();
  });

  it('renders fallback reason', () => {
    render(
      <RestrictionDialog
        notice={{ ...notice, reason: '' }}
        title="Posting restricted"
        message="Writing is restricted."
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText('No reason provided')).toBeInTheDocument();
  });

  it('calls onClose from the Close button', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <RestrictionDialog
        notice={notice}
        title="Posting restricted"
        message="Writing is restricted."
        onClose={onClose}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(onClose).toHaveBeenCalledOnce();
  });
});

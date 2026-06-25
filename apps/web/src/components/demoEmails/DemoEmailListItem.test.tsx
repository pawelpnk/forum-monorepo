import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { DemoEmail } from '@forum/shared';
import { DemoEmailListItem } from './DemoEmailListItem';

const email: DemoEmail = {
  id: 1,
  recipient_email: 'member@example.com',
  subject: 'Forum email delivery test',
  body_text: 'Application: Forum',
  body_html: null,
  kind: 'test_email',
  metadata: {},
  read_at: null,
  created_at: '2026-06-06T12:30:45.000Z',
};

describe('DemoEmailListItem', () => {
  it('renders subject, recipient, kind, and formatted timestamp text', () => {
    render(
      <DemoEmailListItem
        email={email}
        isSelected={false}
        onOpenEmail={vi.fn()}
      />,
    );

    expect(screen.getByText(email.subject)).toBeInTheDocument();
    expect(screen.getByText(/member@example.com/)).toBeInTheDocument();
    expect(screen.getByText(/test_email/)).toBeInTheDocument();
    expect(
      screen.getByText(new RegExp(formattedTimestamp())),
    ).toBeInTheDocument();
  });

  it('renders Unread badge when read_at is null', () => {
    render(
      <DemoEmailListItem
        email={email}
        isSelected={false}
        onOpenEmail={vi.fn()}
      />,
    );

    expect(screen.getByText('Unread')).toBeInTheDocument();
  });

  it('does not render Unread badge when read_at is present', () => {
    render(
      <DemoEmailListItem
        email={{ ...email, read_at: '2026-06-06T12:31:00.000Z' }}
        isSelected={false}
        onOpenEmail={vi.fn()}
      />,
    );

    expect(screen.queryByText('Unread')).not.toBeInTheDocument();
  });

  it('calls onOpenEmail with email when clicked', async () => {
    const user = userEvent.setup();
    const onOpenEmail = vi.fn();

    render(
      <DemoEmailListItem
        email={email}
        isSelected={false}
        onOpenEmail={onOpenEmail}
      />,
    );

    await user.click(
      screen.getByRole('button', { name: /Forum email delivery test/ }),
    );

    expect(onOpenEmail).toHaveBeenCalledWith(email);
  });

  it('applies selected styling when selected', () => {
    render(
      <DemoEmailListItem
        email={email}
        isSelected={true}
        onOpenEmail={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('button', { name: /Forum email delivery test/ }),
    ).toHaveClass('border-sky-400');
  });
});

function formattedTimestamp() {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(email.created_at));
}

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { DemoEmail } from '@forum/shared';
import { DemoEmailList } from './DemoEmailList';

const firstEmail: DemoEmail = {
  id: 1,
  recipient_email: 'member@example.com',
  subject: 'First email',
  body_text: 'First body',
  body_html: null,
  kind: 'test_email',
  metadata: {},
  read_at: null,
  created_at: '2026-06-06T12:30:45.000Z',
};

const secondEmail: DemoEmail = {
  ...firstEmail,
  id: 2,
  recipient_email: 'other@example.com',
  subject: 'Second email',
  read_at: '2026-06-06T12:31:00.000Z',
};

describe('DemoEmailList', () => {
  it('renders all emails', () => {
    render(
      <DemoEmailList
        emails={[firstEmail, secondEmail]}
        selectedEmailId={null}
        onOpenEmail={vi.fn()}
      />,
    );

    expect(screen.getByText('First email')).toBeInTheDocument();
    expect(screen.getByText('Second email')).toBeInTheDocument();
  });

  it('passes selected state to the selected item', () => {
    render(
      <DemoEmailList
        emails={[firstEmail, secondEmail]}
        selectedEmailId={2}
        onOpenEmail={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: /Second email/ })).toHaveClass(
      'border-sky-400',
    );
  });

  it('clicking an item calls onOpenEmail with the clicked email', async () => {
    const user = userEvent.setup();
    const onOpenEmail = vi.fn();

    render(
      <DemoEmailList
        emails={[firstEmail, secondEmail]}
        selectedEmailId={null}
        onOpenEmail={onOpenEmail}
      />,
    );

    await user.click(screen.getByRole('button', { name: /Second email/ }));

    expect(onOpenEmail).toHaveBeenCalledWith(secondEmail);
  });
});

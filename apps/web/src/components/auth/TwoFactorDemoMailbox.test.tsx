import type { DemoEmail } from '@forum/shared';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { useTwoFactorDemoEmails } from '../../hooks/queries/auth/useTwoFactorDemoEmails';
import { TwoFactorDemoMailbox } from './TwoFactorDemoMailbox';

type UseTwoFactorDemoEmailsReturn = ReturnType<typeof useTwoFactorDemoEmails>;

const firstEmail: DemoEmail = {
  id: 1,
  recipient_email: 'member@example.com',
  subject: 'Email 2FA Login Code',
  body_text: 'Code: 123456\nExpires at: 2026-06-06T12:10:00Z',
  body_html: null,
  kind: 'email_two_factor_login',
  metadata: {},
  read_at: null,
  created_at: '2026-06-06T12:00:00.000Z',
};

const secondEmail: DemoEmail = {
  ...firstEmail,
  id: 2,
  recipient_email: 'admin@example.com',
  subject: 'Second Login Code',
  body_text: 'Code: 654321',
};

function pendingDemoEmailsState(
  overrides: Partial<UseTwoFactorDemoEmailsReturn>,
): UseTwoFactorDemoEmailsReturn {
  return {
    isLoading: false,
    data: undefined,
    ...overrides,
  } as UseTwoFactorDemoEmailsReturn;
}

describe('TwoFactorDemoMailbox', () => {
  it('renders loading state', () => {
    render(
      <TwoFactorDemoMailbox
        pendingDemoEmails={pendingDemoEmailsState({
          isLoading: true,
        })}
      />,
    );

    expect(screen.getByText('Loading code email...')).toBeInTheDocument();
  });

  it('renders empty state', () => {
    render(
      <TwoFactorDemoMailbox
        pendingDemoEmails={pendingDemoEmailsState({
          isLoading: false,
          data: { demo_emails: [] },
        })}
      />,
    );

    expect(
      screen.getByText('No code email is available for this challenge yet.'),
    ).toBeInTheDocument();
  });

  it('renders demo email list', () => {
    render(
      <TwoFactorDemoMailbox
        pendingDemoEmails={pendingDemoEmailsState({
          data: { demo_emails: [firstEmail, secondEmail] },
        })}
      />,
    );

    expect(
      screen.getByRole('heading', { name: 'Demo mailbox' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Email 2FA Login Code')).toBeInTheDocument();
    expect(screen.getByText('Second Login Code')).toBeInTheDocument();
    expect(screen.getByText('To member@example.com')).toBeInTheDocument();
    expect(screen.getByText('To admin@example.com')).toBeInTheDocument();
    expect(
      screen.getByText(
        (_, element) => element?.textContent === firstEmail.body_text,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('Code: 654321')).toBeInTheDocument();
  });
});

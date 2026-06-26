import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { DemoEmail } from '@forum/shared';
import { DemoEmailDetail } from './DemoEmailDetail';

const email: DemoEmail = {
  id: 1,
  recipient_email: 'member@example.com',
  subject: 'Forum email delivery test',
  body_text: 'Application: Forum',
  body_html: '<p>Application: Forum</p>',
  kind: 'test_email',
  metadata: {},
  read_at: null,
  created_at: '2026-06-06T12:30:45.000Z',
};

describe('DemoEmailDetail', () => {
  it('renders loading state when isLoading is true', () => {
    render(
      <DemoEmailDetail email={null} isLoading={true} isMarkingRead={false} />,
    );

    expect(screen.getByText('Loading email...')).toBeInTheDocument();
  });

  it('renders empty state when email is null and not loading', () => {
    render(
      <DemoEmailDetail email={null} isLoading={false} isMarkingRead={false} />,
    );

    expect(screen.getByText('Select an email')).toBeInTheDocument();
  });

  it('renders email details and unread status', () => {
    render(
      <DemoEmailDetail email={email} isLoading={false} isMarkingRead={false} />,
    );

    expect(screen.getByText(email.subject)).toBeInTheDocument();
    expect(screen.getByText('To: member@example.com')).toBeInTheDocument();
    expect(screen.getByText('Kind: test_email')).toBeInTheDocument();
    expect(screen.getByText(/Created:/)).toBeInTheDocument();
    expect(screen.getByText('Status: Unread')).toBeInTheDocument();
  });

  it('renders disabled Unread button when email is unread', () => {
    render(
      <DemoEmailDetail email={email} isLoading={false} isMarkingRead={false} />,
    );

    expect(screen.getByRole('button', { name: 'Unread' })).toBeDisabled();
  });

  it('renders Marking read while unread email is being marked read', () => {
    render(
      <DemoEmailDetail email={email} isLoading={false} isMarkingRead={true} />,
    );

    expect(
      screen.getByRole('button', { name: 'Marking read...' }),
    ).toBeDisabled();
  });

  it('renders body text content', () => {
    render(
      <DemoEmailDetail email={email} isLoading={false} isMarkingRead={false} />,
    );

    expect(screen.getByText('Application: Forum')).toBeInTheDocument();
  });

  it('renders body_html inside pre as raw text when present', () => {
    render(
      <DemoEmailDetail email={email} isLoading={false} isMarkingRead={false} />,
    );

    expect(screen.getByText('<p>Application: Forum</p>').tagName).toBe('PRE');
  });

  it('does not render body_html block when body_html is blank', () => {
    render(
      <DemoEmailDetail
        email={{ ...email, body_html: '' }}
        isLoading={false}
        isMarkingRead={false}
      />,
    );

    expect(
      screen.queryByText('<p>Application: Forum</p>'),
    ).not.toBeInTheDocument();
  });
});

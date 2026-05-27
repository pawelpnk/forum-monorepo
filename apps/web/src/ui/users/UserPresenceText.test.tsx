import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { UserPresenceText } from './UserPresenceText';

describe('UserPresenceText', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-05-27T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders Online when online', () => {
    render(<UserPresenceText online={true} lastSeenAt={null} />);

    expect(screen.getByText('Online')).toBeInTheDocument();
  });

  it('renders unknown text when offline without last_seen_at', () => {
    render(<UserPresenceText online={false} lastSeenAt={null} />);

    expect(screen.getByText('Last seen unknown')).toBeInTheDocument();
  });

  it('renders relative last seen text', () => {
    render(
      <UserPresenceText online={false} lastSeenAt="2026-05-27T11:55:00Z" />,
    );

    expect(screen.getByText('Last seen 5 minutes ago')).toBeInTheDocument();
  });

  it('renders older formatted date', () => {
    render(
      <UserPresenceText online={false} lastSeenAt="2026-05-20T10:00:00Z" />,
    );

    expect(screen.getByText('Last seen May 20, 2026')).toBeInTheDocument();
  });
});

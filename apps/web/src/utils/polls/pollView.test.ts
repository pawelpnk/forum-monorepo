import type { Poll } from '@forum/shared';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { pollDurationText, pollRemainingText } from './pollView';

function buildPoll(overrides: Partial<Poll> = {}): Poll {
  return {
    id: 1,
    question: 'Question?',
    created_at: '2026-01-01T12:00:00.000Z',
    closes_at: '2026-01-02T12:00:00.000Z',
    expired: false,
    can_vote: true,
    total_votes: 0,
    user_voted: false,
    user_vote_option_id: null,
    options: [],
    ...overrides,
  };
}

afterEach(() => {
  vi.useRealTimers();
});

describe('pollDurationText', () => {
  it('returns no limit text when poll does not close', () => {
    expect(pollDurationText(buildPoll({ closes_at: null }))).toBe(
      'Duration: No limit',
    );
  });

  it('returns unknown text when created_at is invalid', () => {
    expect(pollDurationText(buildPoll({ created_at: 'nope' }))).toBe(
      'Duration: Unknown',
    );
  });

  it('returns unknown text when closes_at is invalid', () => {
    expect(pollDurationText(buildPoll({ closes_at: 'nope' }))).toBe(
      'Duration: Unknown',
    );
  });

  it('formats original duration in minutes', () => {
    expect(
      pollDurationText(
        buildPoll({
          created_at: '2026-01-01T12:00:00.000Z',
          closes_at: '2026-01-01T12:15:00.000Z',
        }),
      ),
    ).toBe('Duration: 15 minutes');
  });

  it('formats original duration in hours', () => {
    expect(
      pollDurationText(
        buildPoll({
          created_at: '2026-01-01T12:00:00.000Z',
          closes_at: '2026-01-01T18:00:00.000Z',
        }),
      ),
    ).toBe('Duration: 6 hours');
  });

  it('formats original duration in days', () => {
    expect(
      pollDurationText(
        buildPoll({
          created_at: '2026-01-01T12:00:00.000Z',
          closes_at: '2026-01-08T12:00:00.000Z',
        }),
      ),
    ).toBe('Duration: 7 days');
  });
});

describe('pollRemainingText', () => {
  it('returns null when poll does not close', () => {
    expect(pollRemainingText(buildPoll({ closes_at: null }))).toBeNull();
  });

  it('returns closed text when poll is expired', () => {
    expect(pollRemainingText(buildPoll({ expired: true }))).toBe('Poll closed');
  });

  it('returns null when closes_at is invalid', () => {
    expect(pollRemainingText(buildPoll({ closes_at: 'nope' }))).toBeNull();
  });

  it('returns closed text when closes_at is in the past', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-02T12:00:00.000Z'));

    expect(
      pollRemainingText(
        buildPoll({
          closes_at: '2026-01-02T11:59:00.000Z',
        }),
      ),
    ).toBe('Poll closed');
  });

  it('formats remaining time in minutes', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T12:00:00.000Z'));

    expect(
      pollRemainingText(
        buildPoll({
          closes_at: '2026-01-01T12:30:00.000Z',
        }),
      ),
    ).toBe('Ends in 30 minutes');
  });

  it('formats remaining time in hours', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T12:00:00.000Z'));

    expect(
      pollRemainingText(
        buildPoll({
          closes_at: '2026-01-01T15:00:00.000Z',
        }),
      ),
    ).toBe('Ends in 3 hours');
  });

  it('formats remaining time in days', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T12:00:00.000Z'));

    expect(
      pollRemainingText(
        buildPoll({
          closes_at: '2026-01-04T12:00:00.000Z',
        }),
      ),
    ).toBe('Ends in 3 days');
  });
});

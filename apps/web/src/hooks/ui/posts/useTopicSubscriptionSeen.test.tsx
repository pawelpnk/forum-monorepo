import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useMarkSubscriptionSeen } from '../../queries/subscriptions/useMarkSubscriptionSeen';
import { useTopicSubscriptionSeen } from './useTopicSubscriptionSeen';

type UseMarkSubscriptionSeenReturn = ReturnType<typeof useMarkSubscriptionSeen>;

const markSubscriptionSeenMutateMock = vi.fn();

vi.mock('../../queries/subscriptions/useMarkSubscriptionSeen', () => ({
  useMarkSubscriptionSeen: vi.fn(),
}));

function createMutationMock(): UseMarkSubscriptionSeenReturn {
  return {
    mutate: markSubscriptionSeenMutateMock,
    mutateAsync: vi.fn(),
    reset: vi.fn(),
    status: 'idle',
    isIdle: true,
    isPending: false,
    isSuccess: false,
    isError: false,
    isPaused: false,
    failureCount: 0,
    failureReason: null,
    data: undefined,
    error: null,
    variables: undefined,
    submittedAt: 0,
    context: undefined,
  } as UseMarkSubscriptionSeenReturn;
}

describe('useTopicSubscriptionSeen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useMarkSubscriptionSeen).mockReturnValue(createMutationMock());
  });

  it('marks subscribed topics as seen with the latest post id', () => {
    renderHook(() =>
      useTopicSubscriptionSeen({
        isAuthenticated: true,
        latestPostId: 12,
        subscribed: true,
        topicId: 7,
      }),
    );

    expect(markSubscriptionSeenMutateMock).toHaveBeenCalledWith({
      subscribableType: 'Topic',
      subscribableId: 7,
      lastSeenRecordId: 12,
    });
  });

  it('marks a subscribed topic as seen once', () => {
    const { rerender } = renderHook(
      ({ latestPostId }: { latestPostId: number }) =>
        useTopicSubscriptionSeen({
          isAuthenticated: true,
          latestPostId,
          subscribed: true,
          topicId: 7,
        }),
      {
        initialProps: { latestPostId: 12 },
      },
    );

    rerender({ latestPostId: 13 });

    expect(markSubscriptionSeenMutateMock).toHaveBeenCalledTimes(1);
  });

  it('does not mark seen for guests, unsubscribed topics, or missing topics', () => {
    const { rerender } = renderHook(
      ({
        isAuthenticated,
        subscribed,
        topicId,
      }: {
        isAuthenticated: boolean;
        subscribed: boolean;
        topicId: number | null;
      }) =>
        useTopicSubscriptionSeen({
          isAuthenticated,
          latestPostId: 12,
          subscribed,
          topicId,
        }),
      {
        initialProps: {
          isAuthenticated: false,
          subscribed: true,
          topicId: 7,
        },
      },
    );

    rerender({
      isAuthenticated: true,
      subscribed: false,
      topicId: 7,
    });
    rerender({
      isAuthenticated: true,
      subscribed: true,
      topicId: null,
    });

    expect(markSubscriptionSeenMutateMock).not.toHaveBeenCalled();
  });
});

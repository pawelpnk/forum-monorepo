import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useLoungeSubscriptionSeen } from './useLoungeSubscriptionSeen';
import { useMarkSubscriptionSeen } from '../../queries/subscriptions/useMarkSubscriptionSeen';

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

describe('useLoungeSubscriptionSeen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useMarkSubscriptionSeen).mockReturnValue(createMutationMock());
  });

  it('marks expanded subscribed lounge posts as seen', () => {
    renderHook(() =>
      useLoungeSubscriptionSeen({
        isAuthenticated: true,
        loungePostId: 7,
        repliesExpanded: true,
        subscribed: true,
      }),
    );

    expect(markSubscriptionSeenMutateMock).toHaveBeenCalledWith({
      subscribableType: 'LoungePost',
      subscribableId: 7,
    });
  });

  it('does not mark the same lounge post twice', () => {
    const { result } = renderHook(() =>
      useLoungeSubscriptionSeen({
        isAuthenticated: true,
        loungePostId: 7,
        repliesExpanded: false,
        subscribed: true,
      }),
    );

    act(() => result.current.markLoungePostSeen(7));
    act(() => result.current.markLoungePostSeen(7));

    expect(markSubscriptionSeenMutateMock).toHaveBeenCalledTimes(1);
  });

  it('does not mark when guest, collapsed, or unsubscribed', () => {
    const { rerender } = renderHook(
      ({
        isAuthenticated,
        repliesExpanded,
        subscribed,
      }: {
        isAuthenticated: boolean;
        repliesExpanded: boolean;
        subscribed: boolean;
      }) =>
        useLoungeSubscriptionSeen({
          isAuthenticated,
          loungePostId: 7,
          repliesExpanded,
          subscribed,
        }),
      {
        initialProps: {
          isAuthenticated: false,
          repliesExpanded: true,
          subscribed: true,
        },
      },
    );

    rerender({
      isAuthenticated: true,
      repliesExpanded: false,
      subscribed: true,
    });
    rerender({
      isAuthenticated: true,
      repliesExpanded: true,
      subscribed: false,
    });

    expect(markSubscriptionSeenMutateMock).not.toHaveBeenCalled();
  });
});

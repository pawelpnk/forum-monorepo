import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { LoungePost } from '@forum/shared';
import { useLoungeTargetHighlight } from './useLoungeTargetHighlight';

const scrollIntoViewMock = vi.fn();

function createLoungePost(overrides: Partial<LoungePost> = {}): LoungePost {
  return {
    id: 1,
    body: 'First lounge post',
    created_at: '2026-05-09T10:00:00.000Z',
    author: {
      id: 1,
      username: 'alice',
      role: 'member',
    },
    mentioned_users: [],
    reaction_score: 0,
    my_reaction: null,
    can_react: true,
    can_edit: false,
    can_delete: false,
    bookmarked: false,
    can_bookmark: false,
    subscribed: false,
    can_subscribe: false,
    replies_count: 0,
    ...overrides,
  };
}

describe('useLoungeTargetHighlight', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    HTMLElement.prototype.scrollIntoView = scrollIntoViewMock;
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(
      (callback: FrameRequestCallback) => {
        callback(0);
        return 1;
      },
    );
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
  });

  it('tracks lounge post hash targets and scrolls to them', () => {
    const element = document.createElement('div');
    element.id = 'lounge-post-1';
    document.body.append(element);

    const { result } = renderHook(() =>
      useLoungeTargetHighlight({
        locationHash: 'lounge-post-1',
        locationState: undefined,
        loungePosts: [createLoungePost()],
      }),
    );

    expect(result.current.targetElementId).toBe('lounge-post-1');
    expect(result.current.targetLoungePostId).toBeNull();
    expect(scrollIntoViewMock).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'start',
    });

    element.remove();
  });

  it('returns the target lounge post id for lounge reply hash targets', () => {
    const { result } = renderHook(() =>
      useLoungeTargetHighlight({
        locationHash: 'lounge-reply-10',
        locationState: { loungePostId: 7 },
        loungePosts: [],
      }),
    );

    expect(result.current.targetElementId).toBe('lounge-reply-10');
    expect(result.current.targetLoungePostId).toBe(7);
  });

  it('ignores invalid hashes and can clear the current target', () => {
    const { result } = renderHook(() =>
      useLoungeTargetHighlight({
        locationHash: 'not-a-lounge-target',
        locationState: undefined,
        loungePosts: [],
      }),
    );

    expect(result.current.targetElementId).toBeNull();

    const { result: validResult } = renderHook(() =>
      useLoungeTargetHighlight({
        locationHash: 'lounge-post-1',
        locationState: undefined,
        loungePosts: [createLoungePost()],
      }),
    );

    expect(validResult.current.targetElementId).toBe('lounge-post-1');

    act(() => {
      validResult.current.clearTargetElement();
    });

    expect(validResult.current.targetElementId).toBeNull();
  });
});

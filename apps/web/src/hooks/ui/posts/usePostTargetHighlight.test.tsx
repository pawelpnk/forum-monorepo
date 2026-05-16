import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Post } from '@forum/shared';
import {
  postIdFromHash,
  usePostTargetHighlight,
} from './usePostTargetHighlight';

const scrollIntoViewMock = vi.fn();

function createPost(overrides: Partial<Post> = {}): Post {
  return {
    id: 1,
    topic_id: 7,
    user_id: 1,
    author: {
      id: 1,
      username: 'alice',
      role: 'member',
    },
    body: 'First post',
    can_edit: false,
    can_delete: false,
    reaction_score: 0,
    my_reaction: null,
    can_react: false,
    bookmarked: false,
    can_bookmark: false,
    mentioned_users: [],
    ...overrides,
  };
}

describe('postIdFromHash', () => {
  it('reads post ids from hash values', () => {
    expect(postIdFromHash('post-12')).toBe(12);
    expect(postIdFromHash('#post-12')).toBe(12);
  });

  it('returns null for invalid hashes', () => {
    expect(postIdFromHash('not-a-post')).toBeNull();
  });
});

describe('usePostTargetHighlight', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useRealTimers();
    HTMLElement.prototype.scrollIntoView = scrollIntoViewMock;
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(
      (callback: FrameRequestCallback) => {
        callback(0);
        return 1;
      },
    );
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
  });

  it('tracks valid hash targets and scrolls to matching posts', () => {
    const element = document.createElement('div');
    element.id = 'post-2';
    document.body.append(element);

    const { result } = renderHook(() =>
      usePostTargetHighlight({
        locationHash: 'post-2',
        posts: [createPost(), createPost({ id: 2 })],
      }),
    );

    expect(result.current.targetPostId).toBe(2);
    expect(scrollIntoViewMock).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'start',
    });

    element.remove();
  });

  it('ignores invalid hashes', () => {
    const { result } = renderHook(() =>
      usePostTargetHighlight({
        locationHash: 'not-a-post',
        posts: [createPost()],
      }),
    );

    expect(result.current.targetPostId).toBeNull();
    expect(scrollIntoViewMock).not.toHaveBeenCalled();
  });

  it('does not scroll when the target post is not in the list', () => {
    const { result } = renderHook(() =>
      usePostTargetHighlight({
        locationHash: 'post-99',
        posts: [createPost()],
      }),
    );

    expect(result.current.targetPostId).toBe(99);
    expect(scrollIntoViewMock).not.toHaveBeenCalled();
  });

  it('clears highlight after timeout', () => {
    vi.useFakeTimers();
    const element = document.createElement('div');
    element.id = 'post-1';
    document.body.append(element);

    const { result } = renderHook(() =>
      usePostTargetHighlight({
        locationHash: 'post-1',
        posts: [createPost()],
      }),
    );

    expect(result.current.targetPostId).toBe(1);

    act(() => {
      vi.advanceTimersByTime(2500);
    });

    expect(result.current.targetPostId).toBeNull();

    element.remove();
    vi.useRealTimers();
  });
});

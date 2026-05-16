import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { LoungeRepliesResponse } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useLoungeReplies } from './useLoungeReplies';

vi.mock('@forum/shared', () => ({
  getLoungeReplies: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { getLoungeReplies } from '@forum/shared';

const loungeRepliesResponse: LoungeRepliesResponse = {
  replies: [
    {
      id: 5,
      lounge_post_id: 7,
      body: 'Reply body',
      created_at: '2026-05-09T10:05:00.000Z',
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
    },
  ],
};

describe('useLoungeReplies', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('enabled true calls shared endpoint and returns data', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getLoungeReplies).mockResolvedValue(loungeRepliesResponse);

    const { result } = renderHook(() => useLoungeReplies(7, true), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getLoungeReplies).toHaveBeenCalledWith({}, 7);
    expect(result.current.data).toEqual(loungeRepliesResponse);
  });

  it("uses queryKey ['loungeReplies', loungePostId]", async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getLoungeReplies).mockResolvedValue(loungeRepliesResponse);

    renderHook(() => useLoungeReplies(7, true), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(queryClient.getQueryState(['loungeReplies', 7])).toBeDefined();
    });
  });

  it('enabled false does not call shared endpoint', () => {
    const queryClient = createTestQueryClient();

    const { result } = renderHook(() => useLoungeReplies(7, false), {
      wrapper: createTestWrapper(queryClient),
    });

    expect(result.current.fetchStatus).toBe('idle');
    expect(getLoungeReplies).not.toHaveBeenCalled();
  });
});

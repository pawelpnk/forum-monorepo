import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { LoungePostsResponse } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { loungePost } from './loungeHookTestFixtures';
import { useLoungePosts } from './useLoungePosts';

vi.mock('@forum/shared', () => ({
  getLoungePosts: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { getLoungePosts } from '@forum/shared';

const loungePostsResponse: LoungePostsResponse = {
  lounge_posts: [loungePost],
};

describe('useLoungePosts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls getLoungePosts and returns data', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getLoungePosts).mockResolvedValue(loungePostsResponse);

    const { result } = renderHook(() => useLoungePosts(), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getLoungePosts).toHaveBeenCalledWith({});
    expect(result.current.data).toEqual(loungePostsResponse);
  });

  it("uses queryKey ['loungePosts']", async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getLoungePosts).mockResolvedValue(loungePostsResponse);

    renderHook(() => useLoungePosts(), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(queryClient.getQueryState(['loungePosts'])).toBeDefined();
    });
  });
});

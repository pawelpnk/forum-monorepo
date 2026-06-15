import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { LoungePostResponse } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { loungePost } from './loungeHookTestFixtures';
import { useLoungePost } from './useLoungePost';

vi.mock('@forum/shared', () => ({
  getLoungePost: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { getLoungePost } from '@forum/shared';

const loungePostResponse: LoungePostResponse = {
  lounge_post: loungePost,
};

describe('useLoungePost', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls getLoungePost and returns data', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getLoungePost).mockResolvedValue(loungePostResponse);

    const { result } = renderHook(() => useLoungePost(7), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getLoungePost).toHaveBeenCalledWith({}, 7);
    expect(result.current.data).toEqual(loungePostResponse);
  });

  it("uses queryKey ['loungePost', loungePostId]", async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getLoungePost).mockResolvedValue(loungePostResponse);

    renderHook(() => useLoungePost(7), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(queryClient.getQueryState(['loungePost', 7])).toBeDefined();
    });
  });

  it('does not fetch without a valid lounge post id', () => {
    const queryClient = createTestQueryClient();

    renderHook(() => useLoungePost(null), {
      wrapper: createTestWrapper(queryClient),
    });

    expect(getLoungePost).not.toHaveBeenCalled();
  });
});

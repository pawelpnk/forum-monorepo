import { act, renderHook } from '@testing-library/react';
import type { CreatePollParams } from '@forum/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { loungePost } from './loungeHookTestFixtures';
import { useCreateLoungePost } from './useCreateLoungePost';

vi.mock('@forum/shared', () => ({
  createLoungePost: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { createLoungePost } from '@forum/shared';

describe('useCreateLoungePost', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(createLoungePost).mockResolvedValue({
      lounge_post: loungePost,
    });
  });

  it('uses the body-only call for string input and invalidates lounge posts', async () => {
    const queryClient = createTestQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    const { result } = renderHook(() => useCreateLoungePost(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync('Lounge post body');
    });

    expect(createLoungePost).toHaveBeenCalledWith({}, 'Lounge post body');
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungePosts'],
    });
  });

  it('uses the body-only call for object input without images or poll', async () => {
    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useCreateLoungePost(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ body: 'Object body' });
    });

    expect(createLoungePost).toHaveBeenCalledTimes(1);
    expect(createLoungePost).toHaveBeenCalledWith({}, 'Object body');
  });

  it('passes images and an undefined poll for image input', async () => {
    const queryClient = createTestQueryClient();
    const image = new File(['image'], 'image.jpg', { type: 'image/jpeg' });
    const images = [image];
    const { result } = renderHook(() => useCreateLoungePost(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ body: 'Post with image', images });
    });

    expect(createLoungePost).toHaveBeenCalledTimes(1);
    expect(createLoungePost).toHaveBeenCalledWith(
      {},
      'Post with image',
      images,
      undefined,
    );
  });

  it('passes an empty images array and poll for poll-only input', async () => {
    const queryClient = createTestQueryClient();
    const poll: CreatePollParams = {
      question: 'Favorite option?',
      options: ['One', 'Two'],
    };
    const { result } = renderHook(() => useCreateLoungePost(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ body: 'Post with poll', poll });
    });

    expect(createLoungePost).toHaveBeenCalledTimes(1);
    expect(createLoungePost).toHaveBeenCalledWith(
      {},
      'Post with poll',
      [],
      poll,
    );
  });

  it('passes images and poll when both are present', async () => {
    const queryClient = createTestQueryClient();
    const image = new File(['image'], 'image.jpg', { type: 'image/jpeg' });
    const images = [image];
    const poll: CreatePollParams = {
      question: 'Favorite option?',
      options: ['One', 'Two'],
    };
    const { result } = renderHook(() => useCreateLoungePost(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        body: 'Post with image and poll',
        images,
        poll,
      });
    });

    expect(createLoungePost).toHaveBeenCalledTimes(1);
    expect(createLoungePost).toHaveBeenCalledWith(
      {},
      'Post with image and poll',
      images,
      poll,
    );
  });
});

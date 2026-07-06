import { act, renderHook } from '@testing-library/react';
import type { CreatePollParams } from '@forum/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useCreatePost } from './useCreatePost';

vi.mock('@forum/shared', () => ({
  createPost: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { createPost } from '@forum/shared';

describe('useCreatePost', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(createPost).mockResolvedValue({
      post: {
        id: 1,
        topic_id: 7,
        user_id: 1,
        author: {
          id: 1,
          username: 'alice',
          role: 'member',
        },
        body: 'Hello',
        can_edit: true,
        can_delete: false,
        reaction_score: 0,
        my_reaction: null,
        can_react: false,
        mentioned_users: [],
      },
    });
  });

  it('uses the body-only call for string input', async () => {
    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useCreatePost(7), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync('Hello');
    });

    expect(createPost).toHaveBeenCalledTimes(1);
    expect(createPost).toHaveBeenCalledWith({}, 7, 'Hello');
  });

  it('uses the body-only call for object input without images or poll', async () => {
    const queryClient = createTestQueryClient();
    const { result } = renderHook(() => useCreatePost(7), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ body: 'Object body' });
    });

    expect(createPost).toHaveBeenCalledTimes(1);
    expect(createPost).toHaveBeenCalledWith({}, 7, 'Object body');
  });

  it('passes images and an undefined poll for image input', async () => {
    const queryClient = createTestQueryClient();
    const image = new File(['image'], 'image.jpg', { type: 'image/jpeg' });
    const images = [image];
    const { result } = renderHook(() => useCreatePost(7), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ body: 'Post with image', images });
    });

    expect(createPost).toHaveBeenCalledTimes(1);
    expect(createPost).toHaveBeenCalledWith(
      {},
      7,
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
    const { result } = renderHook(() => useCreatePost(7), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ body: 'Post with poll', poll });
    });

    expect(createPost).toHaveBeenCalledTimes(1);
    expect(createPost).toHaveBeenCalledWith(
      {},
      7,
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
    const { result } = renderHook(() => useCreatePost(7), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        body: 'Post with image and poll',
        images,
        poll,
      });
    });

    expect(createPost).toHaveBeenCalledTimes(1);
    expect(createPost).toHaveBeenCalledWith(
      {},
      7,
      'Post with image and poll',
      images,
      poll,
    );
  });
});

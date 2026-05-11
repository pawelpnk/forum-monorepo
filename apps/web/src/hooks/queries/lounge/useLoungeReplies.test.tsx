import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useLoungeReplies } from './useLoungeReplies';
import { useCreateLoungeReply } from './useCreateLoungeReply';
import { useUpdateLoungeReply } from './useUpdateLoungeReply';
import { useDeleteLoungeReply } from './useDeleteLoungeReply';
import { useToggleLoungeReplyReaction } from './useToggleLoungeReplyReaction';

vi.mock('@forum/shared', () => ({
  getLoungeReplies: vi.fn(),
  createLoungeReply: vi.fn(),
  updateLoungeReply: vi.fn(),
  deleteLoungeReply: vi.fn(),
  toggleLoungeReplyReaction: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import {
  createLoungeReply,
  deleteLoungeReply,
  getLoungeReplies,
  toggleLoungeReplyReaction,
  updateLoungeReply,
} from '@forum/shared';

type LoungeRepliesResponse = Awaited<ReturnType<typeof getLoungeReplies>>;

const loungeReply = {
  id: 5,
  lounge_post_id: 7,
  body: 'Reply body',
  created_at: '2026-05-09T10:05:00.000Z',
  author: {
    id: 1,
    username: 'alice',
    role: 'member' as const,
  },
  mentioned_users: [],
  reaction_score: 0,
  my_reaction: null,
  can_react: true,
  can_edit: false,
  can_delete: false,
};

function createWrapper(queryClient: QueryClient) {
  return function Wrapper({ children }: React.PropsWithChildren) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };
}

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

describe('useLoungeReplies', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('enabled true calls shared endpoint', async () => {
    const mockData: LoungeRepliesResponse = { replies: [loungeReply] };
    const queryClient = createQueryClient();

    vi.mocked(getLoungeReplies).mockResolvedValue(mockData);

    const { result } = renderHook(() => useLoungeReplies(7, true), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getLoungeReplies).toHaveBeenCalledWith({}, 7);
    expect(result.current.data).toEqual(mockData);
  });

  it('enabled false does not call shared endpoint', () => {
    const queryClient = createQueryClient();

    const { result } = renderHook(() => useLoungeReplies(7, false), {
      wrapper: createWrapper(queryClient),
    });

    expect(result.current.fetchStatus).toBe('idle');
    expect(getLoungeReplies).not.toHaveBeenCalled();
  });

  it('create reply invalidates replies and posts', async () => {
    const queryClient = createQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(createLoungeReply).mockResolvedValue({
      lounge_reply: loungeReply,
    });

    const { result } = renderHook(() => useCreateLoungeReply(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ loungePostId: 7, body: 'Reply body' });
    });

    expect(createLoungeReply).toHaveBeenCalledWith({}, 7, 'Reply body');
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungeReplies', 7],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungePosts'],
    });
  });

  it('update reply invalidates replies and posts', async () => {
    const queryClient = createQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(updateLoungeReply).mockResolvedValue({
      lounge_reply: loungeReply,
    });

    const { result } = renderHook(() => useUpdateLoungeReply(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        loungePostId: 7,
        replyId: 5,
        body: 'Updated reply',
      });
    });

    expect(updateLoungeReply).toHaveBeenCalledWith({}, 7, 5, 'Updated reply');
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungeReplies', 7],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungePosts'],
    });
  });

  it('delete reply invalidates replies and posts', async () => {
    const queryClient = createQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(deleteLoungeReply).mockResolvedValue(undefined);

    const { result } = renderHook(() => useDeleteLoungeReply(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ loungePostId: 7, replyId: 5 });
    });

    expect(deleteLoungeReply).toHaveBeenCalledWith({}, 7, 5);
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungeReplies', 7],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungePosts'],
    });
  });

  it('toggle reply reaction invalidates replies and posts', async () => {
    const queryClient = createQueryClient();
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    vi.mocked(toggleLoungeReplyReaction).mockResolvedValue({
      lounge_reply: loungeReply,
    });

    const { result } = renderHook(() => useToggleLoungeReplyReaction(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        loungePostId: 7,
        replyId: 5,
        kind: 'like',
      });
    });

    expect(toggleLoungeReplyReaction).toHaveBeenCalledWith({}, 7, 5, 'like');
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungeReplies', 7],
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({
      queryKey: ['loungePosts'],
    });
  });
});

import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { startEmailTwoFactor } from '@forum/shared';
import { useStartEmailTwoFactor } from './useStartEmailTwoFactor';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';

vi.mock('@forum/shared', () => ({
  startEmailTwoFactor: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useStartEmailTwoFactor', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('starts email 2FA enable challenge', async () => {
    const queryClient = createTestQueryClient();
    const response = {
      challenge_token: 'challenge-token',
      expires_at: '2026-06-06T12:00:00Z',
    };

    vi.mocked(startEmailTwoFactor).mockResolvedValue(response);

    const { result } = renderHook(() => useStartEmailTwoFactor(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync();
    });

    expect(startEmailTwoFactor).toHaveBeenCalledWith({});
  });
});

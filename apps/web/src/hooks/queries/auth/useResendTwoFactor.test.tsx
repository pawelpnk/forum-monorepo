import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resendTwoFactor } from '@forum/shared';
import { useResendTwoFactor } from './useResendTwoFactor';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';

vi.mock('@forum/shared', () => ({
  resendTwoFactor: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  rawApi: { client: 'raw' },
}));

describe('useResendTwoFactor', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls resend endpoint with challenge token', async () => {
    const queryClient = createTestQueryClient();
    const response = {
      challenge_token: 'challenge-token',
      expires_at: '2026-06-06T12:00:00Z',
    };

    vi.mocked(resendTwoFactor).mockResolvedValue(response);

    const { result } = renderHook(() => useResendTwoFactor(), {
      wrapper: createTestWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({ challengeToken: 'challenge-token' });
    });

    expect(resendTwoFactor).toHaveBeenCalledWith(
      { client: 'raw' },
      {
        two_factor: {
          challenge_token: 'challenge-token',
        },
      },
    );
  });
});

import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getTwoFactorDemoEmails } from '@forum/shared';
import { useTwoFactorDemoEmails } from './useTwoFactorDemoEmails';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { demoEmailsResponse } from '../demoEmails/demoEmailHookTestFixtures';

vi.mock('@forum/shared', () => ({
  getTwoFactorDemoEmails: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  rawApi: { client: 'raw' },
}));

describe('useTwoFactorDemoEmails', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads demo emails with the pending challenge token', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getTwoFactorDemoEmails).mockResolvedValue(demoEmailsResponse);

    const { result } = renderHook(
      () => useTwoFactorDemoEmails('challenge-token'),
      {
        wrapper: createTestWrapper(queryClient),
      },
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getTwoFactorDemoEmails).toHaveBeenCalledWith(
      { client: 'raw' },
      'challenge-token',
    );
    expect(result.current.data).toEqual(demoEmailsResponse);
  });

  it('does not load without a challenge token', () => {
    const queryClient = createTestQueryClient();

    renderHook(() => useTwoFactorDemoEmails(null), {
      wrapper: createTestWrapper(queryClient),
    });

    expect(getTwoFactorDemoEmails).not.toHaveBeenCalled();
  });
});

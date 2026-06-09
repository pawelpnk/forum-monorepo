import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getDemoEmails } from '@forum/shared';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';
import { useDemoEmails } from './useDemoEmails';
import { demoEmailsResponse } from './demoEmailHookTestFixtures';

vi.mock('@forum/shared', () => ({
  getDemoEmails: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useDemoEmails', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads demo emails with filters', async () => {
    const queryClient = createTestQueryClient();
    const options = {
      recipientEmail: 'member@example.com',
      kind: 'test_email',
      limit: 25,
    };

    vi.mocked(getDemoEmails).mockResolvedValue(demoEmailsResponse);

    const { result } = renderHook(() => useDemoEmails(true, options), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getDemoEmails).toHaveBeenCalledWith({}, options);
    expect(
      queryClient.getQueryCache().find({
        queryKey: ['demoEmails', 'member@example.com', 'test_email', 25],
        exact: true,
      })?.state.data,
    ).toEqual(demoEmailsResponse);
  });

  it('does not load when disabled', () => {
    const { result } = renderHook(() => useDemoEmails(false), {
      wrapper: createTestWrapper(createTestQueryClient()),
    });

    expect(result.current.fetchStatus).toBe('idle');
    expect(getDemoEmails).not.toHaveBeenCalled();
  });
});

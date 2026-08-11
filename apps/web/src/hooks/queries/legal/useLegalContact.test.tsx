import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError, LegalContact } from '@forum/shared';
import { useLegalContact } from './useLegalContact';
import { createTestQueryClient, createTestWrapper } from '../testQueryClient';

vi.mock('@forum/shared', () => ({
  getLegalContact: vi.fn(),
}));

vi.mock('../../../app/api', () => ({
  api: {},
}));

import { getLegalContact } from '@forum/shared';

const legalContact: LegalContact = {
  administrator_name: 'Demo Administrator',
  contact_email: 'legal@example.com',
};

describe('useLegalContact', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('calls getLegalContact and caches data with the legal contact query key', async () => {
    const queryClient = createTestQueryClient();

    vi.mocked(getLegalContact).mockResolvedValue(legalContact);

    const { result } = renderHook(() => useLegalContact(), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getLegalContact).toHaveBeenCalledWith({});
    expect(result.current.data).toEqual(legalContact);
    expect(
      queryClient.getQueryCache().find({
        queryKey: ['legalContact'],
        exact: true,
      })?.state.data,
    ).toEqual(legalContact);
  });

  it('exposes ApiError from getLegalContact', async () => {
    const queryClient = createTestQueryClient();
    const error: ApiError = {
      error: {
        code: 'unknown_error',
        message: 'Legal contact unavailable',
        details: {},
      },
    };

    vi.mocked(getLegalContact).mockRejectedValue(error);

    const { result } = renderHook(() => useLegalContact(), {
      wrapper: createTestWrapper(queryClient),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toEqual(error);
  });
});

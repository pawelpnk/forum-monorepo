import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError } from '@forum/shared';
import { markDemoEmailRead } from '@forum/shared';
import { useMarkDemoEmailRead } from './useMarkDemoEmailRead';
import {
  demoEmail,
  demoEmailResponse,
  demoEmailsResponse,
  readDemoEmail,
} from './demoEmailHookTestFixtures';

vi.mock('@forum/shared', async () => {
  const actual =
    await vi.importActual<typeof import('@forum/shared')>('@forum/shared');

  return {
    ...actual,
    markDemoEmailRead: vi.fn(),
  };
});

vi.mock('../../../app/api', () => ({
  api: {},
}));

describe('useMarkDemoEmailRead', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('marks email read and updates query cache state', async () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        mutations: { retry: false },
      },
    });

    queryClient.setQueryData(
      ['demoEmails', null, null, 50],
      demoEmailsResponse,
    );
    queryClient.setQueryData(['demoEmail', demoEmail.id], demoEmailResponse);

    vi.mocked(markDemoEmailRead).mockResolvedValue({
      demo_email: readDemoEmail,
    });

    const wrapper = ({ children }: React.PropsWithChildren) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useMarkDemoEmailRead(), {
      wrapper,
    });

    await act(async () => {
      await result.current.mutateAsync(demoEmail.id);
    });

    expect(markDemoEmailRead).toHaveBeenCalledWith({}, demoEmail.id);
    expect(queryClient.getQueryData(['demoEmail', demoEmail.id])).toEqual({
      demo_email: readDemoEmail,
    });
    expect(queryClient.getQueryData(['demoEmails', null, null, 50])).toEqual({
      demo_emails: [readDemoEmail],
    });
  });

  it('exposes ApiError from mark read failure', async () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        mutations: { retry: false },
      },
    });
    const error: ApiError = {
      error: {
        code: 'not_found',
        message: 'DemoEmail not found',
        details: {},
      },
    };

    vi.mocked(markDemoEmailRead).mockRejectedValue(error);

    const wrapper = ({ children }: React.PropsWithChildren) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useMarkDemoEmailRead(), {
      wrapper,
    });

    await act(async () => {
      await expect(result.current.mutateAsync(demoEmail.id)).rejects.toEqual(
        error,
      );
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toEqual(error);
  });
});

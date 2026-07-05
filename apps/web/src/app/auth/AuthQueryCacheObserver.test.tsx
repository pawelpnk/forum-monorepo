import { render, waitFor } from '@testing-library/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { createTestQueryClient } from '../../hooks/queries/testQueryClient';
import {
  AuthContext,
  type AuthContextValue,
  type AuthStatus,
} from '../../ui/auth/auth-context';
import { AuthQueryCacheObserver } from './AuthQueryCacheObserver';

describe('AuthQueryCacheObserver', () => {
  it('does not clear query cache on initial guest render', () => {
    const queryClient = createTestQueryClient();
    const clearSpy = vi.spyOn(queryClient, 'clear');
    queryClient.setQueryData(['private'], { ok: true });

    renderObserver({ queryClient, status: 'guest' });

    expect(clearSpy).not.toHaveBeenCalled();
    expect(queryClient.getQueryData(['private'])).toEqual({ ok: true });
  });

  it('clears query cache when auth status transitions from authenticated to guest', async () => {
    const queryClient = createTestQueryClient();
    const clearSpy = vi.spyOn(queryClient, 'clear');
    queryClient.setQueryData(['private'], { ok: true });

    const { rerenderStatus } = renderObserver({
      queryClient,
      status: 'authenticated',
    });

    expect(clearSpy).not.toHaveBeenCalled();

    rerenderStatus('guest');

    await waitFor(() => {
      expect(clearSpy).toHaveBeenCalledTimes(1);
    });
    expect(queryClient.getQueryData(['private'])).toBeUndefined();
  });

  it('clears query cache when auth status transitions from bootstrapping to guest', async () => {
    const queryClient = createTestQueryClient();
    const clearSpy = vi.spyOn(queryClient, 'clear');
    queryClient.setQueryData(['private'], { ok: true });

    const { rerenderStatus } = renderObserver({
      queryClient,
      status: 'bootstrapping',
    });

    rerenderStatus('guest');

    await waitFor(() => {
      expect(clearSpy).toHaveBeenCalledTimes(1);
    });
    expect(queryClient.getQueryData(['private'])).toBeUndefined();
  });

  it('does not clear query cache on non-guest transitions', () => {
    const queryClient = createTestQueryClient();
    const clearSpy = vi.spyOn(queryClient, 'clear');
    queryClient.setQueryData(['private'], { ok: true });

    const { rerenderStatus } = renderObserver({
      queryClient,
      status: 'idle',
    });

    rerenderStatus('bootstrapping');
    rerenderStatus('authenticated');

    expect(clearSpy).not.toHaveBeenCalled();
    expect(queryClient.getQueryData(['private'])).toEqual({ ok: true });
  });
});

function renderObserver({
  queryClient,
  status,
}: {
  queryClient: ReturnType<typeof createTestQueryClient>;
  status: AuthStatus;
}) {
  const view = render(observerTree({ queryClient, status }));

  return {
    ...view,
    rerenderStatus(nextStatus: AuthStatus) {
      view.rerender(observerTree({ queryClient, status: nextStatus }));
    },
  };
}

function observerTree({
  queryClient,
  status,
}: {
  queryClient: ReturnType<typeof createTestQueryClient>;
  status: AuthStatus;
}) {
  return (
    <AuthContext.Provider value={authContextValue(status)}>
      <QueryClientProvider client={queryClient}>
        <AuthQueryCacheObserver />
      </QueryClientProvider>
    </AuthContext.Provider>
  );
}

function authContextValue(status: AuthStatus): AuthContextValue {
  return {
    user: null,
    status,
    setSession: vi.fn(),
    setUser: vi.fn(),
    setStatus: vi.fn(),
    clearSession: vi.fn(),
  };
}

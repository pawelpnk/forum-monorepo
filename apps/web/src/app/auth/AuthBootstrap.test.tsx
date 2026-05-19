import { render, screen } from '@testing-library/react';
import { StrictMode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthBootstrap } from './AuthBootstrap';

const mutateMock = vi.fn();
const setStatusMock = vi.fn();
const clearSessionMock = vi.fn();

vi.mock('../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../hooks/queries/auth/useRefreshSession', () => ({
  useRefreshSession: vi.fn(),
}));

import { useAuth } from '../../ui/auth/useAuth';
import { useRefreshSession } from '../../hooks/queries/auth/useRefreshSession';

type UseAuthReturn = ReturnType<typeof useAuth>;
type UseRefreshSessionReturn = ReturnType<typeof useRefreshSession>;

function createUseAuthMock(
  overrides: Partial<UseAuthReturn> = {},
): UseAuthReturn {
  return {
    user: null,
    status: 'idle',
    setSession: vi.fn(),
    setUser: vi.fn(),
    setStatus: setStatusMock,
    clearSession: clearSessionMock,
    ...overrides,
  };
}

function createUseRefreshSessionMock(
  overrides: Partial<UseRefreshSessionReturn> = {},
): UseRefreshSessionReturn {
  return {
    mutate: mutateMock,
    isPending: false,
    error: null,
    data: undefined,
    variables: undefined,
    isError: false,
    isIdle: true,
    isPaused: false,
    isSuccess: false,
    status: 'idle',
    failureCount: 0,
    failureReason: null,
    submittedAt: 0,
    mutateAsync: vi.fn(),
    reset: vi.fn(),
    context: undefined,
    ...overrides,
  } as UseRefreshSessionReturn;
}

describe('AuthBootstrap', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(useAuth).mockReturnValue(createUseAuthMock());
    vi.mocked(useRefreshSession).mockReturnValue(createUseRefreshSessionMock());
  });

  it('renders children', () => {
    render(
      <AuthBootstrap>
        <div>App content</div>
      </AuthBootstrap>,
    );

    expect(screen.getByText('App content')).toBeInTheDocument();
  });

  it('starts bootstrapping and refreshes session when status is idle', () => {
    render(
      <AuthBootstrap>
        <div>App content</div>
      </AuthBootstrap>,
    );

    expect(setStatusMock).toHaveBeenCalledWith('bootstrapping');
    expect(mutateMock).toHaveBeenCalledOnce();
    expect(mutateMock).toHaveBeenCalledWith(
      undefined,
      expect.objectContaining({
        onSuccess: expect.any(Function),
        onError: expect.any(Function),
      }),
    );
  });

  it('does not refresh twice during strict mode bootstrap', () => {
    render(
      <StrictMode>
        <AuthBootstrap>
          <div>App content</div>
        </AuthBootstrap>
      </StrictMode>,
    );

    expect(setStatusMock).toHaveBeenCalledOnce();
    expect(mutateMock).toHaveBeenCalledOnce();
  });

  it('does nothing when status is not idle', () => {
    vi.mocked(useAuth).mockReturnValue(
      createUseAuthMock({
        status: 'authenticated',
      }),
    );

    render(
      <AuthBootstrap>
        <div>App content</div>
      </AuthBootstrap>,
    );

    expect(setStatusMock).not.toHaveBeenCalled();
    expect(mutateMock).not.toHaveBeenCalled();
  });

  it('sets authenticated status when refresh succeeds', () => {
    render(
      <AuthBootstrap>
        <div>App content</div>
      </AuthBootstrap>,
    );

    const [, options] = mutateMock.mock.calls[0];

    options.onSuccess();

    expect(setStatusMock).toHaveBeenCalledWith('authenticated');
  });

  it('clears session when refresh fails', () => {
    render(
      <AuthBootstrap>
        <div>App content</div>
      </AuthBootstrap>,
    );

    const [, options] = mutateMock.mock.calls[0];

    options.onError();

    expect(clearSessionMock).toHaveBeenCalledOnce();
  });
});

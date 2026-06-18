import type { User } from '@forum/shared';

type AuthSessionStatus = 'idle' | 'bootstrapping' | 'authenticated' | 'guest';

type AuthSessionState = {
  accessToken: string | null;
  accessTokenExpiresAt: number | null;
  user: User | null;
  status: AuthSessionStatus;
};

type AuthSessionListener = () => void;

export const ACCESS_TOKEN_REFRESH_MARGIN_MS = 60 * 1000;

let state: AuthSessionState = {
  accessToken: null,
  accessTokenExpiresAt: null,
  user: null,
  status: 'idle',
};

const listeners = new Set<AuthSessionListener>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function updateState(nextState: AuthSessionState) {
  state = nextState;
  emitChange();
}

export function subscribeAuthSession(listener: AuthSessionListener) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getAuthSessionSnapshot() {
  return state;
}

export function getAccessToken() {
  return state.accessToken;
}

export function getAccessTokenExpiresAt() {
  return state.accessTokenExpiresAt;
}

export function shouldRefreshAccessToken() {
  if (state.status !== 'authenticated') return false;
  if (!state.accessToken || !state.accessTokenExpiresAt) return true;

  return (
    Date.now() >= state.accessTokenExpiresAt - ACCESS_TOKEN_REFRESH_MARGIN_MS
  );
}

export function setAuthSession({
  accessToken,
  accessTokenExpiresAt,
  user,
}: {
  accessToken: string;
  accessTokenExpiresAt: string;
  user: User;
}) {
  updateState({
    accessToken,
    accessTokenExpiresAt: parseAccessTokenExpiresAt(accessTokenExpiresAt),
    user,
    status: 'authenticated',
  });
}

export function setAuthUser(user: User | null) {
  updateState({
    ...state,
    user,
    status: user ? 'authenticated' : 'guest',
  });
}

export function setAuthStatus(status: AuthSessionStatus) {
  updateState({
    ...state,
    status,
  });
}

export function clearAuthSession() {
  updateState({
    accessToken: null,
    accessTokenExpiresAt: null,
    user: null,
    status: 'guest',
  });
}

function parseAccessTokenExpiresAt(value: string) {
  const timestamp = Date.parse(value);

  return Number.isFinite(timestamp) ? timestamp : null;
}

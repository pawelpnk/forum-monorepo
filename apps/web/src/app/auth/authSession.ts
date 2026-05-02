import type { User } from '@forum/shared';

type AuthSessionStatus = 'idle' | 'bootstrapping' | 'authenticated' | 'guest';

type AuthSessionState = {
  accessToken: string | null;
  user: User | null;
  status: AuthSessionStatus;
};

type AuthSessionListener = () => void;

let state: AuthSessionState = {
  accessToken: null,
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

export function setAuthSession({
  accessToken,
  user = null,
}: {
  accessToken: string;
  user?: User | null;
}) {
  updateState({
    accessToken,
    user,
    status: user ? 'authenticated' : 'idle',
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
    user: null,
    status: 'guest',
  });
}

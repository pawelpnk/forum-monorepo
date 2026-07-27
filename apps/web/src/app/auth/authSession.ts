import type { User } from '@forum/shared';

type AuthSessionStatus = 'idle' | 'bootstrapping' | 'authenticated' | 'guest';

type AuthSessionState = {
  accessToken: string | null;
  accessTokenExpiresAt: number | null;
  user: User | null;
  status: AuthSessionStatus;
};

type AuthSessionListener = () => void;
type ClearAuthSessionOptions = {
  broadcast?: boolean;
};
type AuthSessionBroadcastMessage = {
  type: typeof AUTH_SESSION_CLEARED_MESSAGE_TYPE;
};

export const ACCESS_TOKEN_REFRESH_MARGIN_MS = 60 * 1000;

const AUTH_SESSION_CHANNEL_NAME = 'forum-auth-session';
const AUTH_SESSION_CLEARED_MESSAGE_TYPE = 'auth-session-cleared';

let state: AuthSessionState = {
  accessToken: null,
  accessTokenExpiresAt: null,
  user: null,
  status: 'idle',
};

const listeners = new Set<AuthSessionListener>();
let authSessionBroadcastChannel: BroadcastChannel | null = null;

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

export function clearAuthSession(options: ClearAuthSessionOptions = {}) {
  updateState({
    accessToken: null,
    accessTokenExpiresAt: null,
    user: null,
    status: 'guest',
  });

  if (options.broadcast !== false) {
    broadcastAuthSessionCleared();
  }
}

function parseAccessTokenExpiresAt(value: string) {
  const timestamp = Date.parse(value);

  return Number.isFinite(timestamp) ? timestamp : null;
}

function initializeAuthSessionBroadcastChannel() {
  if (typeof BroadcastChannel === 'undefined') return;
  if (authSessionBroadcastChannel) return;

  try {
    authSessionBroadcastChannel = new BroadcastChannel(
      AUTH_SESSION_CHANNEL_NAME,
    );
    authSessionBroadcastChannel.addEventListener(
      'message',
      handleAuthSessionBroadcastMessage,
    );
  } catch {
    authSessionBroadcastChannel = null;
  }
}

function handleAuthSessionBroadcastMessage(event: MessageEvent<unknown>) {
  if (!isAuthSessionClearedMessage(event.data)) return;

  clearAuthSession({ broadcast: false });
}

function isAuthSessionClearedMessage(
  value: unknown,
): value is AuthSessionBroadcastMessage {
  return (
    typeof value === 'object' &&
    value !== null &&
    'type' in value &&
    value.type === AUTH_SESSION_CLEARED_MESSAGE_TYPE
  );
}

function broadcastAuthSessionCleared() {
  authSessionBroadcastChannel?.postMessage({
    type: AUTH_SESSION_CLEARED_MESSAGE_TYPE,
  } satisfies AuthSessionBroadcastMessage);
}

initializeAuthSessionBroadcastChannel();

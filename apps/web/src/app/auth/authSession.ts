import type { User } from '@forum/shared';

type AuthSessionStatus = 'idle' | 'bootstrapping' | 'authenticated' | 'guest';

type AuthSessionState = {
  accessToken: string | null;
  user: User | null;
  status: AuthSessionStatus;
};

type AuthSessionListener = () => void;

type StoredAuthSession = {
  accessToken: string;
  user: User | null;
};

export const AUTH_SESSION_STORAGE_KEY = 'forum.authSession';

const storedSession = readStoredAuthSession();

let state: AuthSessionState = {
  accessToken: storedSession?.accessToken ?? null,
  user: storedSession?.user ?? null,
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
  writeStoredAuthSession({ accessToken, user });
  updateState({
    accessToken,
    user,
    status: user ? 'authenticated' : 'idle',
  });
}

export function setAuthUser(user: User | null) {
  if (state.accessToken) {
    writeStoredAuthSession({ accessToken: state.accessToken, user });
  }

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
  clearStoredAuthSession();
  updateState({
    accessToken: null,
    user: null,
    status: 'guest',
  });
}

function readStoredAuthSession(): StoredAuthSession | null {
  const rawSession = readStoredValue(AUTH_SESSION_STORAGE_KEY);
  if (!rawSession) return null;

  try {
    const parsed = JSON.parse(rawSession) as unknown;
    if (!isRecord(parsed)) return null;
    if (typeof parsed.accessToken !== 'string') return null;

    const user = isStoredUser(parsed.user) ? parsed.user : null;

    return {
      accessToken: parsed.accessToken,
      user,
    };
  } catch {
    return null;
  }
}

function writeStoredAuthSession(session: StoredAuthSession) {
  writeStoredValue(AUTH_SESSION_STORAGE_KEY, JSON.stringify(session));
}

function clearStoredAuthSession() {
  removeStoredValue(AUTH_SESSION_STORAGE_KEY);
}

function authStorage() {
  try {
    if (typeof window === 'undefined') return null;

    return window.localStorage;
  } catch {
    return null;
  }
}

function readStoredValue(key: string) {
  const storage = authStorage();
  if (!storage || typeof storage.getItem !== 'function') return null;

  return storage.getItem(key);
}

function writeStoredValue(key: string, value: string) {
  const storage = authStorage();
  if (!storage || typeof storage.setItem !== 'function') return;

  storage.setItem(key, value);
}

function removeStoredValue(key: string) {
  const storage = authStorage();
  if (!storage || typeof storage.removeItem !== 'function') return;

  storage.removeItem(key);
}

function isStoredUser(value: unknown): value is User {
  if (!isRecord(value)) return false;

  return (
    typeof value.id === 'number' &&
    typeof value.email === 'string' &&
    typeof value.username === 'string' &&
    (value.role === 'member' || value.role === 'admin')
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

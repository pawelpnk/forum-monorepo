import { useMemo, useSyncExternalStore, type ReactNode } from 'react';
import {
  clearAuthSession,
  getAuthSessionSnapshot,
  setAuthSession,
  setAuthStatus,
  setAuthUser,
  subscribeAuthSession,
} from '../../app/auth/authSession';
import {
  AuthContext,
  type AuthContextValue,
  type SetSessionArgs,
} from './auth-context';

type Props = {
  children: ReactNode;
};

export function AuthProvider({ children }: Props) {
  const session = useSyncExternalStore(
    subscribeAuthSession,
    getAuthSessionSnapshot,
    getAuthSessionSnapshot,
  );

  function setSession({
    accessToken,
    accessTokenExpiresAt,
    user,
  }: SetSessionArgs) {
    setAuthSession({
      accessToken,
      accessTokenExpiresAt,
      user,
    });
  }

  function setUser(user: AuthContextValue['user']) {
    setAuthUser(user);
  }

  function clearSession() {
    clearAuthSession();
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session.user,
      status: session.status,
      setSession,
      setUser,
      setStatus: setAuthStatus,
      clearSession,
    }),
    [session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

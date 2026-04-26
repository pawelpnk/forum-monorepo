import { useMemo, useState, type ReactNode } from 'react';
import { clearTokens, setAccessToken } from '../../app/auth/authSession';
import {
  AuthContext,
  type AuthContextValue,
  type AuthStatus,
  type SetSessionArgs,
} from './auth-context';

type Props = {
  children: ReactNode;
};

export function AuthProvider({ children }: Props) {
  const [user, setUserState] = useState<AuthContextValue['user']>(null);
  const [status, setStatus] = useState<AuthStatus>('idle');

  function setSession({ accessToken, user = null }: SetSessionArgs) {
    setAccessToken(accessToken);
    setUserState(user);
    setStatus(user ? 'authenticated' : 'idle');
  }

  function setUser(user: AuthContextValue['user']) {
    setUserState(user);
    setStatus(user ? 'authenticated' : 'guest');
  }

  function clearSession() {
    clearTokens();
    setUserState(null);
    setStatus('guest');
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      setSession,
      setUser,
      setStatus,
      clearSession,
    }),
    [user, status],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

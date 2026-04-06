import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { User } from '@forum/shared';
import { clearTokens, setAccessToken } from './authSession';

type AuthStatus = 'idle' | 'bootstrapping' | 'authenticated' | 'guest';

type SetSessionArgs = {
  accessToken: string;
  user?: User | null;
};

type AuthContextValue = {
  user: User | null;
  status: AuthStatus;
  setSession: (args: SetSessionArgs) => void;
  setUser: (user: User | null) => void;
  setStatus: (status: AuthStatus) => void;
  clearSession: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type Props = {
  children: ReactNode;
};

export function AuthProvider({ children }: Props) {
  const [user, setUserState] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>('idle');

  function setSession({ accessToken, user = null }: SetSessionArgs) {
    setAccessToken(accessToken);
    setUserState(user);
    setStatus(user ? 'authenticated' : 'idle');
  }

  function setUser(user: User | null) {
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

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}

import { createContext } from 'react';
import type { User } from '@forum/shared';

export type AuthStatus = 'idle' | 'bootstrapping' | 'authenticated' | 'guest';

export type SetSessionArgs = {
  accessToken: string;
  accessTokenExpiresAt: string;
  user: User;
};

export type AuthContextValue = {
  user: User | null;
  status: AuthStatus;
  setSession: (args: SetSessionArgs) => void;
  setUser: (user: User | null) => void;
  setStatus: (status: AuthStatus) => void;
  clearSession: () => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

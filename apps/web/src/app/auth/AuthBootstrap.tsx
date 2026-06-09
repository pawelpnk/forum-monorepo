import { useEffect, useRef } from 'react';
import { getMe } from '@forum/shared';
import { useAuth } from '../../ui/auth/useAuth';
import { getAccessToken } from './authSession';
import { api, refreshAuthSession } from '../api';

type Props = {
  children: React.ReactNode;
};

export function AuthBootstrap({ children }: Props) {
  const { status, setStatus, setUser, clearSession } = useAuth();
  const bootstrapStartedRef = useRef(false);
  const bootstrapRequestStartedRef = useRef(false);

  useEffect(() => {
    if (status !== 'idle') return;
    if (bootstrapStartedRef.current) return;

    bootstrapStartedRef.current = true;
    setStatus('bootstrapping');
  }, [status, setStatus]);

  useEffect(() => {
    if (status !== 'bootstrapping') return;
    if (bootstrapRequestStartedRef.current) return;

    bootstrapRequestStartedRef.current = true;

    async function bootstrapSession() {
      try {
        if (getAccessToken()) {
          const data = await getMe(api);
          setUser(data.user);
          return;
        }

        const data = await refreshAuthSession();
        setUser(data.user);
      } catch {
        clearSession();
      }
    }

    void bootstrapSession();
  }, [status, setUser, clearSession]);

  return <>{children}</>;
}

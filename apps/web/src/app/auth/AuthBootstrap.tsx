import { useEffect, useRef } from 'react';
import { useAuth } from '../../ui/auth/useAuth';
import { useMe } from '../../hooks/queries/auth/useMe';
import { getAccessToken } from './authSession';

type Props = {
  children: React.ReactNode;
};

export function AuthBootstrap({ children }: Props) {
  const { status, setStatus, setUser, clearSession } = useAuth();
  const hasAccessToken = Boolean(getAccessToken());
  const meQuery = useMe(status === 'bootstrapping' && hasAccessToken);
  const bootstrapStartedRef = useRef(false);

  useEffect(() => {
    if (status !== 'idle') return;
    if (bootstrapStartedRef.current) return;

    bootstrapStartedRef.current = true;

    if (!getAccessToken()) {
      clearSession();
      return;
    }

    setStatus('bootstrapping');
  }, [status, setStatus, clearSession]);

  useEffect(() => {
    if (status !== 'bootstrapping') return;

    if (meQuery.isSuccess && meQuery.data) {
      setUser(meQuery.data.user);
      return;
    }

    if (meQuery.isError) {
      clearSession();
    }
  }, [
    status,
    meQuery.isSuccess,
    meQuery.isError,
    meQuery.data,
    setUser,
    clearSession,
  ]);

  return <>{children}</>;
}

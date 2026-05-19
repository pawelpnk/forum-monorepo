import { useEffect, useRef } from 'react';
import { useAuth } from '../../ui/auth/useAuth';
import { useRefreshSession } from '../../hooks/queries/auth/useRefreshSession';

type Props = {
  children: React.ReactNode;
};

export function AuthBootstrap({ children }: Props) {
  const { status, setStatus, clearSession } = useAuth();
  const refreshMutation = useRefreshSession();
  const refreshStartedRef = useRef(false);

  useEffect(() => {
    if (status !== 'idle') return;
    if (refreshStartedRef.current) return;

    refreshStartedRef.current = true;
    setStatus('bootstrapping');

    refreshMutation.mutate(undefined, {
      onSuccess: () => {
        setStatus('authenticated');
      },
      onError: () => {
        clearSession();
      },
    });
  }, [status, setStatus, clearSession, refreshMutation]);

  return <>{children}</>;
}

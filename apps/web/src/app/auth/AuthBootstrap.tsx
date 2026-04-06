import { useEffect } from 'react';
import { useAuth } from '../../ui/auth/useAuth';
import { useRefreshSession } from '../../hooks/queries/auth/useRefreshSession';

type Props = {
  children: React.ReactNode;
};

export function AuthBootstrap({ children }: Props) {
  const { status, setStatus, clearSession } = useAuth();
  const refreshMutation = useRefreshSession();

  useEffect(() => {
    if (status !== 'idle') return;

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

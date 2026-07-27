import { useEffect, type ReactNode } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useAuth } from './useAuth';

type Props = {
  children: ReactNode;
};

const LOADING_SESSION_LABEL = 'Loading session...';

export function AuthenticatedOnly({ children }: Props) {
  const navigate = useNavigate();
  const { status } = useAuth();

  useEffect(() => {
    if (status === 'guest') {
      void navigate({ to: '/sign_in' });
    }
  }, [status, navigate]);

  if (status === 'bootstrapping' || status === 'idle') {
    return <div>{LOADING_SESSION_LABEL}</div>;
  }

  if (status !== 'authenticated') {
    return null;
  }

  return <>{children}</>;
}

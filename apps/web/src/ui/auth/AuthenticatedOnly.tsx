import { useEffect, type ReactNode } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useAuth } from '../../app/auth/AuthContext';

type Props = {
  children: ReactNode;
};

export function AuthenticatedOnly({ children }: Props) {
  const navigate = useNavigate();
  const { status } = useAuth();

  useEffect(() => {
    if (status === 'guest') {
      void navigate({ to: '/sign_in' });
    }
  }, [status, navigate]);

  if (status === 'guest') {
    return null;
  }

  if (status === 'bootstrapping' || status === 'idle') {
    return <div>Loading session...</div>;
  }

  return <>{children}</>;
}

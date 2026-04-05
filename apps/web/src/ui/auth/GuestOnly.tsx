import { useEffect, type ReactNode } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useAuth } from '../../app/auth/AuthContext';

type Props = {
  children: ReactNode;
};

export function GuestOnly({ children }: Props) {
  const navigate = useNavigate();
  const { status } = useAuth();

  useEffect(() => {
    if (status === 'authenticated') {
      void navigate({ to: '/categories' });
    }
  }, [status, navigate]);

  if (status === 'authenticated') {
    return null;
  }

  return <>{children}</>;
}

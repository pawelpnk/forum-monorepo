import type { ReactNode } from 'react';
import { useAuth } from '../auth/useAuth';
import { useNotificationsStream } from './useNotificationsStream';

type Props = {
  children: ReactNode;
};

export function NotificationsStreamProvider({ children }: Props) {
  const { status } = useAuth();

  if (status !== 'authenticated') {
    return children;
  }

  return (
    <AuthenticatedNotificationsStream>
      {children}
    </AuthenticatedNotificationsStream>
  );
}

function AuthenticatedNotificationsStream({ children }: Props) {
  useNotificationsStream();

  return children;
}

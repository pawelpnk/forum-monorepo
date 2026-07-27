import type { ReactNode } from 'react';
import { useAuthAccess } from '../auth/useAuthAccess';
import { useNotificationsStream } from '../../hooks/ui/notifications/useNotificationsStream';

type Props = {
  children: ReactNode;
};

export function NotificationsStreamProvider({ children }: Props) {
  const { isAuthenticated } = useAuthAccess();

  if (!isAuthenticated) {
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

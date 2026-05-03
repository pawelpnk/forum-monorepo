import type { ReactNode } from 'react';
import { useNotificationsStream } from './useNotificationsStream';

type Props = {
  children: ReactNode;
};

export function NotificationsStreamProvider({ children }: Props) {
  useNotificationsStream();

  return children;
}

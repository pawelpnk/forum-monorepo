import type { ReactNode } from 'react';
import { EmptyState } from '../feedback/EmptyState';
import { useAuthAccess } from './useAuthAccess';

type Props = {
  children: ReactNode;
  title?: string;
  description?: string;
};

export function AdminOnly({
  children,
  title = 'Admin access required',
  description = 'Only admins can access this page.',
}: Props) {
  const { isAdmin } = useAuthAccess();

  if (!isAdmin) {
    return <EmptyState title={title} description={description} />;
  }

  return <>{children}</>;
}

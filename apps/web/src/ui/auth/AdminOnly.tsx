import type { ReactNode } from 'react';
import { EmptyState } from '../feedback/EmptyState';
import { useAuthAccess } from './useAuthAccess';

type Props = {
  children: ReactNode;
  title?: string;
  description?: string;
};

const ADMIN_ACCESS_REQUIRED_TITLE = 'Admin access required';
const ADMIN_ACCESS_REQUIRED_DESCRIPTION = 'Only admins can access this page.';

export function AdminOnly({
  children,
  title = ADMIN_ACCESS_REQUIRED_TITLE,
  description = ADMIN_ACCESS_REQUIRED_DESCRIPTION,
}: Props) {
  const { isAdmin } = useAuthAccess();

  if (!isAdmin) {
    return <EmptyState title={title} description={description} />;
  }

  return <>{children}</>;
}

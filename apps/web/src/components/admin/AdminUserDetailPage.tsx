import { Link, useParams } from '@tanstack/react-router';
import { useAdminUser } from '../../hooks/queries/admin/useAdminUser';
import { useAuth } from '../../ui/auth/useAuth';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { Card } from '../../ui/primitives/card/Card';
import { userIdFromParams } from '../../utils/admin/userIdFromParams';
import { AdminUserRestrictionForm } from './AdminUserRestrictionForm';
import { AdminUserRestrictionsList } from './AdminUserRestrictionsList';

const pageClass = 'space-y-6';

const backLinkClass =
  'text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400';

const headerClass = 'space-y-2';

const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass = 'text-sm text-zinc-600 dark:text-zinc-400';

const gridClass = 'grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]';

const loadingCardClass = 'p-5';

const loadingTextClass = 'text-sm text-zinc-600 dark:text-zinc-400';

export function AdminUserDetailPage() {
  const params = useParams({ strict: false });
  const userId = userIdFromParams(params);
  const { user, status } = useAuth();
  const isAdmin = status === 'authenticated' && user?.role === 'admin';
  const adminUser = useAdminUser(userId, isAdmin);

  return (
    <AuthenticatedOnly>
      <section className={pageClass}>
        <Link to="/admin/users" className={backLinkClass}>
          Back to users
        </Link>

        {!isAdmin && (
          <EmptyState
            title="Admin access required"
            description="Only admins can manage user restrictions."
          />
        )}

        {isAdmin && userId === null && <EmptyState title="Invalid user id" />}

        {isAdmin && adminUser.error && <ErrorState error={adminUser.error} />}

        {isAdmin && adminUser.isLoading && (
          <Card className={loadingCardClass}>
            <div className={loadingTextClass}>Loading user...</div>
          </Card>
        )}

        {isAdmin && adminUser.data && (
          <>
            <div className={headerClass}>
              <h1 className={titleClass}>{adminUser.data.user.username}</h1>
              <p className={subtitleClass}>
                {adminUser.data.user.email} · {adminUser.data.user.role}
              </p>
            </div>

            <div className={gridClass}>
              <AdminUserRestrictionsList user={adminUser.data.user} />
              <AdminUserRestrictionForm userId={adminUser.data.user.id} />
            </div>
          </>
        )}
      </section>
    </AuthenticatedOnly>
  );
}

import { Link } from '@tanstack/react-router';
import { useAdminUsers } from '../../hooks/queries/admin/useAdminUsers';
import { useAuth } from '../../ui/auth/useAuth';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { Card } from '../../ui/primitives/card/Card';

const pageClass = 'space-y-6';

const headerClass = 'space-y-2';

const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass = 'text-sm text-zinc-600 dark:text-zinc-400';

const cardClass = 'overflow-hidden';

const loadingClass = 'p-6 text-sm text-zinc-500 dark:text-zinc-400';

const tableClass = 'w-full text-left text-sm';

const headerRowClass =
  'border-b border-zinc-200 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:text-zinc-400';

const headerCellClass = 'px-4 py-3 font-semibold';

const rowClass =
  'border-b border-zinc-100 last:border-0 dark:border-zinc-800/70';

const cellClass = 'px-4 py-3';

const usernameClass = 'font-medium text-zinc-950 dark:text-zinc-50';

const linkClass =
  'text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400';

const restrictionBadgeClass =
  'inline-flex rounded-full bg-rose-100 px-2 py-1 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300';

export function AdminUsersPage() {
  const { user, status } = useAuth();
  const isAdmin = status === 'authenticated' && user?.role === 'admin';
  const users = useAdminUsers(isAdmin);

  return (
    <AuthenticatedOnly>
      <section className={pageClass}>
        <div className={headerClass}>
          <h1 className={titleClass}>Admin users</h1>
          <p className={subtitleClass}>
            Review accounts, apply restrictions, and revoke active bans.
          </p>
        </div>

        {!isAdmin && (
          <EmptyState
            title="Admin access required"
            description="Only admins can manage user restrictions."
          />
        )}

        {isAdmin && users.error && <ErrorState error={users.error} />}

        {isAdmin && users.isLoading && (
          <Card className={cardClass}>
            <div className={loadingClass}>Loading users...</div>
          </Card>
        )}

        {isAdmin && users.data?.users.length === 0 && (
          <EmptyState title="No users found" />
        )}

        {isAdmin && users.data && users.data.users.length > 0 && (
          <Card className={cardClass}>
            <table className={tableClass}>
              <thead>
                <tr className={headerRowClass}>
                  <th className={headerCellClass}>User</th>
                  <th className={headerCellClass}>Role</th>
                  <th className={headerCellClass}>Active restrictions</th>
                  <th className={headerCellClass}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.data.users.map((adminUser) => (
                  <tr key={adminUser.id} className={rowClass}>
                    <td className={cellClass}>
                      <div className={usernameClass}>{adminUser.username}</div>
                      <div>{adminUser.email}</div>
                    </td>
                    <td className={cellClass}>{adminUser.role}</td>
                    <td className={cellClass}>
                      {adminUser.active_restrictions.length > 0 ? (
                        <span className={restrictionBadgeClass}>
                          {adminUser.active_restrictions.length} active
                        </span>
                      ) : (
                        'None'
                      )}
                    </td>
                    <td className={cellClass}>
                      <Link
                        to="/admin/users/$userId"
                        params={{ userId: String(adminUser.id) }}
                        className={linkClass}
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </section>
    </AuthenticatedOnly>
  );
}

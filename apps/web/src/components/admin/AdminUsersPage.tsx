import { Link } from '@tanstack/react-router';
import { useAdminUsers } from '../../hooks/queries/admin/useAdminUsers';
import { useAuthAccess } from '../../ui/auth/useAuthAccess';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
import { AdminOnly } from '../../ui/auth/AdminOnly';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { Card } from '../../ui/primitives/card/Card';
import {
  pageClass,
  headerClass,
  titleClass,
  subtitleClass,
  cardClass,
  loadingClass,
  tableClass,
  headerRowClass,
  headerCellClass,
  rowClass,
  cellClass,
  usernameClass,
  linkClass,
  restrictionBadgeClass,
} from '../../styles/admin/AdminUsersPage';

export function AdminUsersPage() {
  const { isAdmin } = useAuthAccess();
  const users = useAdminUsers(isAdmin);

  return (
    <AuthenticatedOnly>
      <section className={pageClass}>
        <AdminOnly description="Only admins can manage user restrictions.">
          <div className={headerClass}>
            <h1 className={titleClass}>Admin users</h1>
            <p className={subtitleClass}>
              Review accounts, apply restrictions, and revoke active bans.
            </p>
          </div>

          {users.error && <ErrorState error={users.error} />}

          {users.isLoading && (
            <Card className={cardClass}>
              <div className={loadingClass}>Loading users...</div>
            </Card>
          )}

          {users.data?.users.length === 0 && (
            <EmptyState title="No users found" />
          )}

          {users.data && users.data.users.length > 0 && (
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
                        <div className={usernameClass}>
                          {adminUser.username}
                        </div>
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
        </AdminOnly>
      </section>
    </AuthenticatedOnly>
  );
}

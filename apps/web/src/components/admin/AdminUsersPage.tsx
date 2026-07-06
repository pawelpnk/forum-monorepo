import { Link } from '@tanstack/react-router';
import { useAdminUsers } from '../../hooks/queries/admin/useAdminUsers';
import { useAuth } from '../../ui/auth/useAuth';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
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

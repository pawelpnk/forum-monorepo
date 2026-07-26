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

const ADMIN_USERS_ONLY_DESCRIPTION =
  'Only admins can manage user restrictions.';
const ADMIN_USERS_TITLE = 'Admin users';
const ADMIN_USERS_SUBTITLE =
  'Review accounts, apply restrictions, and revoke active bans.';
const LOADING_USERS_LABEL = 'Loading users...';
const NO_USERS_FOUND_TITLE = 'No users found';
const USER_HEADER = 'User';
const ROLE_HEADER = 'Role';
const ACTIVE_RESTRICTIONS_HEADER = 'Active restrictions';
const ACTIONS_HEADER = 'Actions';
const ACTIVE_RESTRICTIONS_SUFFIX = 'active';
const NO_ACTIVE_RESTRICTIONS_LABEL = 'None';
const MANAGE_USER_LABEL = 'Manage';

export function AdminUsersPage() {
  const { isAdmin } = useAuthAccess();
  const users = useAdminUsers(isAdmin);
  const adminUsers = users.data?.users ?? [];
  const hasAdminUsers = adminUsers.length > 0;
  const showEmptyUsers = users.data !== undefined && !hasAdminUsers;

  return (
    <AuthenticatedOnly>
      <section className={pageClass}>
        <AdminOnly description={ADMIN_USERS_ONLY_DESCRIPTION}>
          <div className={headerClass}>
            <h1 className={titleClass}>{ADMIN_USERS_TITLE}</h1>
            <p className={subtitleClass}>{ADMIN_USERS_SUBTITLE}</p>
          </div>

          {users.error && <ErrorState error={users.error} />}

          {users.isLoading && (
            <Card className={cardClass}>
              <div className={loadingClass}>{LOADING_USERS_LABEL}</div>
            </Card>
          )}

          {showEmptyUsers && <EmptyState title={NO_USERS_FOUND_TITLE} />}

          {hasAdminUsers && (
            <Card className={cardClass}>
              <table className={tableClass}>
                <thead>
                  <tr className={headerRowClass}>
                    <th className={headerCellClass}>{USER_HEADER}</th>
                    <th className={headerCellClass}>{ROLE_HEADER}</th>
                    <th className={headerCellClass}>
                      {ACTIVE_RESTRICTIONS_HEADER}
                    </th>
                    <th className={headerCellClass}>{ACTIONS_HEADER}</th>
                  </tr>
                </thead>
                <tbody>
                  {adminUsers.map((adminUser) => {
                    const activeRestrictionsCount =
                      adminUser.active_restrictions.length;
                    const activeRestrictionsLabel = `${activeRestrictionsCount} ${ACTIVE_RESTRICTIONS_SUFFIX}`;

                    return (
                      <tr key={adminUser.id} className={rowClass}>
                        <td className={cellClass}>
                          <div className={usernameClass}>
                            {adminUser.username}
                          </div>
                          <div>{adminUser.email}</div>
                        </td>
                        <td className={cellClass}>{adminUser.role}</td>
                        <td className={cellClass}>
                          {activeRestrictionsCount > 0 ? (
                            <span className={restrictionBadgeClass}>
                              {activeRestrictionsLabel}
                            </span>
                          ) : (
                            NO_ACTIVE_RESTRICTIONS_LABEL
                          )}
                        </td>
                        <td className={cellClass}>
                          <Link
                            to="/admin/users/$userId"
                            params={{ userId: String(adminUser.id) }}
                            className={linkClass}
                          >
                            {MANAGE_USER_LABEL}
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Card>
          )}
        </AdminOnly>
      </section>
    </AuthenticatedOnly>
  );
}

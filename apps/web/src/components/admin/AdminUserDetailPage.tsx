import { Link, useParams } from '@tanstack/react-router';
import { useAdminUser } from '../../hooks/queries/admin/useAdminUser';
import { useAuthAccess } from '../../ui/auth/useAuthAccess';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
import { AdminOnly } from '../../ui/auth/AdminOnly';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { Card } from '../../ui/primitives/card/Card';
import { userIdFromParams } from '../../utils/admin/userIdFromParams';
import { AdminUserRestrictionForm } from './AdminUserRestrictionForm';
import { AdminUserRestrictionsList } from './AdminUserRestrictionsList';
import {
  pageClass,
  backLinkClass,
  headerClass,
  titleClass,
  subtitleClass,
  gridClass,
  loadingCardClass,
  loadingTextClass,
} from '../../styles/admin/AdminUserDetailPage';

const ADMIN_USER_DETAIL_ONLY_DESCRIPTION =
  'Only admins can manage user restrictions.';
const BACK_TO_USERS_LABEL = 'Back to users';
const INVALID_USER_ID_TITLE = 'Invalid user id';
const LOADING_USER_LABEL = 'Loading user...';

export function AdminUserDetailPage() {
  const params = useParams({ strict: false });
  const userId = userIdFromParams(params);
  const { isAdmin } = useAuthAccess();
  const adminUser = useAdminUser(userId, isAdmin);

  return (
    <AuthenticatedOnly>
      <section className={pageClass}>
        <AdminOnly description={ADMIN_USER_DETAIL_ONLY_DESCRIPTION}>
          <Link to="/admin/users" className={backLinkClass}>
            {BACK_TO_USERS_LABEL}
          </Link>

          {userId === null && <EmptyState title={INVALID_USER_ID_TITLE} />}

          {adminUser.error && <ErrorState error={adminUser.error} />}

          {adminUser.isLoading && (
            <Card className={loadingCardClass}>
              <div className={loadingTextClass}>{LOADING_USER_LABEL}</div>
            </Card>
          )}

          {adminUser.data && (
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
        </AdminOnly>
      </section>
    </AuthenticatedOnly>
  );
}

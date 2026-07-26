import type { AdminUser } from '@forum/shared';
import { useRevokeUserRestriction } from '../../hooks/queries/admin/useRevokeUserRestriction';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Card } from '../../ui/primitives/card/Card';
import { AdminUserRestrictionItem } from './AdminUserRestrictionItem';
import {
  cardClass,
  sectionTitleClass,
  listClass,
  errorWrapperClass,
} from '../../styles/admin/AdminUserRestrictionsList';

type Props = {
  user: AdminUser;
};

const NO_RESTRICTIONS_TITLE = 'No restrictions';
const NO_RESTRICTIONS_DESCRIPTION = 'This user has no moderation history yet.';
const RESTRICTIONS_TITLE = 'Restrictions';

export function AdminUserRestrictionsList({ user }: Props) {
  const revokeRestriction = useRevokeUserRestriction();
  const restrictions = user.restrictions ?? [];

  function revoke(restrictionId: number) {
    revokeRestriction.mutate({
      userId: user.id,
      restrictionId,
    });
  }

  if (restrictions.length === 0) {
    return (
      <EmptyState
        title={NO_RESTRICTIONS_TITLE}
        description={NO_RESTRICTIONS_DESCRIPTION}
      />
    );
  }

  return (
    <Card className={cardClass}>
      <h2 className={sectionTitleClass}>{RESTRICTIONS_TITLE}</h2>
      <div className={listClass}>
        {restrictions.map((restriction) => (
          <AdminUserRestrictionItem
            key={restriction.id}
            restriction={restriction}
            isPending={revokeRestriction.isPending}
            onRevoke={revoke}
          />
        ))}
      </div>

      {revokeRestriction.error && (
        <div className={errorWrapperClass}>
          <ErrorState error={revokeRestriction.error} />
        </div>
      )}
    </Card>
  );
}

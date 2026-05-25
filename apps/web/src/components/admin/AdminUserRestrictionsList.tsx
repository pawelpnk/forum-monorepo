import type { AdminUser } from '@forum/shared';
import { useRevokeUserRestriction } from '../../hooks/queries/admin/useRevokeUserRestriction';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Card } from '../../ui/primitives/card/Card';
import { AdminUserRestrictionItem } from './AdminUserRestrictionItem';

type Props = {
  user: AdminUser;
};

const cardClass = 'p-5';

const sectionTitleClass =
  'text-base font-semibold text-zinc-950 dark:text-zinc-50';

const listClass = 'mt-4 space-y-3';

const errorWrapperClass = 'mt-4';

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
        title="No restrictions"
        description="This user has no moderation history yet."
      />
    );
  }

  return (
    <Card className={cardClass}>
      <h2 className={sectionTitleClass}>Restrictions</h2>
      <div className={listClass}>
        {restrictions.map((restriction) => (
          <AdminUserRestrictionItem
            key={restriction.id}
            restriction={restriction}
            userId={user.id}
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

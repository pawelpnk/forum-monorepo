import type { UserRestriction } from '@forum/shared';
import { Button } from '../../ui/primitives/button/Button';
import { restrictionSummary } from '../../utils/admin/restrictionSummary';

type Props = {
  restriction: UserRestriction;
  userId: number;
  isPending: boolean;
  onRevoke: (restrictionId: number) => void;
};

const itemClass =
  'rounded-xl border border-zinc-200 p-4 text-sm dark:border-zinc-800';

const headerClass = 'flex items-start justify-between gap-3';

const titleClass = 'font-medium text-zinc-950 dark:text-zinc-50';

const mutedTextClass = 'text-sm text-zinc-600 dark:text-zinc-400';

export function AdminUserRestrictionItem({
  restriction,
  userId: _userId,
  isPending,
  onRevoke,
}: Props) {
  const title = restriction.kind === 'login_ban' ? 'Login ban' : 'Posting ban';

  return (
    <article className={itemClass}>
      <div className={headerClass}>
        <div>
          <div className={titleClass}>{title}</div>
          <div className={mutedTextClass}>
            {restrictionSummary(restriction)}
          </div>
        </div>

        {restriction.revoked_at ? (
          <span className={mutedTextClass}>Revoked</span>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            disabled={isPending}
            onClick={() => onRevoke(restriction.id)}
          >
            Revoke
          </Button>
        )}
      </div>
      <p className={mutedTextClass}>
        {restriction.reason || 'No reason provided'}
      </p>
    </article>
  );
}

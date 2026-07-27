import type { UserRestriction } from '@forum/shared';
import { Button } from '../../ui/primitives/button/Button';
import { restrictionSummary } from '../../utils/admin/restrictionSummary';
import {
  itemClass,
  headerClass,
  titleClass,
  mutedTextClass,
} from '../../styles/admin/AdminUserRestrictionItem';

type Props = {
  restriction: UserRestriction;
  isPending: boolean;
  onRevoke: (restrictionId: number) => void;
};

const LOGIN_BAN_TITLE = 'Login ban';
const POSTING_BAN_TITLE = 'Posting ban';
const REVOKED_LABEL = 'Revoked';
const REVOKE_LABEL = 'Revoke';
const NO_REASON_PROVIDED_LABEL = 'No reason provided';

export function AdminUserRestrictionItem({
  restriction,
  isPending,
  onRevoke,
}: Props) {
  const title =
    restriction.kind === 'login_ban' ? LOGIN_BAN_TITLE : POSTING_BAN_TITLE;
  const reasonText = restriction.reason || NO_REASON_PROVIDED_LABEL;

  function revokeRestriction() {
    onRevoke(restriction.id);
  }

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
          <span className={mutedTextClass}>{REVOKED_LABEL}</span>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            disabled={isPending}
            onClick={revokeRestriction}
          >
            {REVOKE_LABEL}
          </Button>
        )}
      </div>
      <p className={mutedTextClass}>{reasonText}</p>
    </article>
  );
}

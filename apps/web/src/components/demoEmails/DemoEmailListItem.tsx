import type { DemoEmail } from '@forum/shared';
import { formatTimestamp } from '../../helpers/formatTimestamp';
import { joinClasses } from '../../helpers/joinClasses';
import {
  listButtonClass,
  selectedListButtonClass,
  readListButtonClass,
  unreadListButtonClass,
  listItemHeaderClass,
  subjectClass,
  metaClass,
  badgeClass,
} from '../../styles/demoEmails/DemoEmailListItem';

type DemoEmailListItemProps = {
  email: DemoEmail;
  isSelected: boolean;
  onOpenEmail: (email: DemoEmail) => void;
};

const UNREAD_EMAIL_LABEL = 'Unread';
const EMAIL_META_SEPARATOR = ' - ';

export function DemoEmailListItem({
  email,
  isSelected,
  onOpenEmail,
}: DemoEmailListItemProps) {
  function openCurrentEmail() {
    onOpenEmail(email);
  }

  return (
    <li>
      <button
        type="button"
        className={joinClasses(
          listButtonClass,
          email.read_at === null ? unreadListButtonClass : readListButtonClass,
          isSelected ? selectedListButtonClass : '',
        )}
        onClick={openCurrentEmail}
      >
        <span className={listItemHeaderClass}>
          <span className={subjectClass}>{email.subject}</span>
          {email.read_at === null && (
            <span className={badgeClass}>{UNREAD_EMAIL_LABEL}</span>
          )}
        </span>
        <span className={metaClass}>
          {email.recipient_email}
          {EMAIL_META_SEPARATOR}
          {email.kind}
          {EMAIL_META_SEPARATOR}
          {formatTimestamp(email.created_at)}
        </span>
      </button>
    </li>
  );
}

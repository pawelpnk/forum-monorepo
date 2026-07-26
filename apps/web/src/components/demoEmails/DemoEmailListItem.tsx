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
          {email.read_at === null && <span className={badgeClass}>Unread</span>}
        </span>
        <span className={metaClass}>
          {email.recipient_email} - {email.kind} -{' '}
          {formatTimestamp(email.created_at)}
        </span>
      </button>
    </li>
  );
}

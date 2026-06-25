import type { DemoEmail } from '@forum/shared';
import { formatTimestamp } from '../../helpers/formatTimestamp';
import { joinClasses } from '../../helpers/joinClasses';

const listButtonClass =
  'w-full rounded-lg border p-4 text-left transition hover:border-zinc-400 dark:hover:border-zinc-600';
const selectedListButtonClass =
  'border-sky-400 bg-sky-50 dark:border-sky-700 dark:bg-sky-950/40';
const readListButtonClass =
  'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950';
const unreadListButtonClass =
  'border-zinc-300 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900';
const listItemHeaderClass = 'flex items-start justify-between gap-3';
const subjectClass = 'text-sm font-semibold text-zinc-950 dark:text-zinc-50';
const metaClass = 'mt-1 text-xs text-zinc-500 dark:text-zinc-400';
const badgeClass =
  'rounded-full bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-800 dark:bg-sky-950 dark:text-sky-200';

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
  return (
    <li>
      <button
        type="button"
        className={joinClasses(
          listButtonClass,
          email.read_at === null ? unreadListButtonClass : readListButtonClass,
          isSelected ? selectedListButtonClass : '',
        )}
        onClick={() => onOpenEmail(email)}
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

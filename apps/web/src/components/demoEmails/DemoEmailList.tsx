import type { DemoEmail } from '@forum/shared';
import { DemoEmailListItem } from './DemoEmailListItem';
import { listClass } from '../../styles/demoEmails/DemoEmailList';

type DemoEmailListProps = {
  emails: DemoEmail[];
  selectedEmailId: number | null;
  onOpenEmail: (email: DemoEmail) => void;
};

export function DemoEmailList({
  emails,
  selectedEmailId,
  onOpenEmail,
}: DemoEmailListProps) {
  return (
    <ul className={listClass}>
      {emails.map((email) => (
        <DemoEmailListItem
          key={email.id}
          email={email}
          isSelected={selectedEmailId === email.id}
          onOpenEmail={onOpenEmail}
        />
      ))}
    </ul>
  );
}

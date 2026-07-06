import type { DemoEmail } from '@forum/shared';
import { formatTimestamp } from '../../helpers/formatTimestamp';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';
import { DemoEmailBodyText } from './DemoEmailBodyText';
import {
  detailClass,
  detailTitleClass,
  detailMetaClass,
  htmlBodyClass,
  loadingClass,
} from '../../styles/demoEmails/DemoEmailDetail';

type DemoEmailDetailProps = {
  email: DemoEmail | null;
  isLoading: boolean;
  isMarkingRead: boolean;
};

export function DemoEmailDetail({
  email,
  isLoading,
  isMarkingRead,
}: DemoEmailDetailProps) {
  if (isLoading) {
    return (
      <Card>
        <div className={detailClass}>
          <p className={loadingClass}>Loading email...</p>
        </div>
      </Card>
    );
  }

  if (!email) {
    return <EmptyState title="Select an email" />;
  }

  return (
    <Card>
      <article className={detailClass}>
        <div>
          <h2 className={detailTitleClass}>{email.subject}</h2>
          <div className={detailMetaClass}>
            <div>To: {email.recipient_email}</div>
            <div>Kind: {email.kind}</div>
            <div>Created: {formatTimestamp(email.created_at)}</div>
            <div>Status: {email.read_at === null ? 'Unread' : 'Read'}</div>
          </div>
        </div>

        {email.read_at === null && (
          <Button type="button" variant="secondary" size="sm" disabled>
            {isMarkingRead ? 'Marking read...' : 'Unread'}
          </Button>
        )}

        <DemoEmailBodyText body={email.body_text} />

        {email.body_html && (
          <pre className={htmlBodyClass}>{email.body_html}</pre>
        )}
      </article>
    </Card>
  );
}

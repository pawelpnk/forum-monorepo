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

const LOADING_EMAIL_LABEL = 'Loading email...';
const SELECT_EMAIL_TITLE = 'Select an email';
const TO_LABEL = 'To';
const KIND_LABEL = 'Kind';
const CREATED_LABEL = 'Created';
const STATUS_LABEL = 'Status';
const UNREAD_STATUS_LABEL = 'Unread';
const READ_STATUS_LABEL = 'Read';
const MARKING_READ_LABEL = 'Marking read...';

export function DemoEmailDetail({
  email,
  isLoading,
  isMarkingRead,
}: DemoEmailDetailProps) {
  if (isLoading) {
    return (
      <Card>
        <div className={detailClass}>
          <p className={loadingClass}>{LOADING_EMAIL_LABEL}</p>
        </div>
      </Card>
    );
  }

  if (!email) {
    return <EmptyState title={SELECT_EMAIL_TITLE} />;
  }

  const statusLabel =
    email.read_at === null ? UNREAD_STATUS_LABEL : READ_STATUS_LABEL;
  const readBadgeLabel = isMarkingRead
    ? MARKING_READ_LABEL
    : UNREAD_STATUS_LABEL;

  return (
    <Card>
      <article className={detailClass}>
        <div>
          <h2 className={detailTitleClass}>{email.subject}</h2>
          <div className={detailMetaClass}>
            <div>
              {TO_LABEL}: {email.recipient_email}
            </div>
            <div>
              {KIND_LABEL}: {email.kind}
            </div>
            <div>
              {CREATED_LABEL}: {formatTimestamp(email.created_at)}
            </div>
            <div>
              {STATUS_LABEL}: {statusLabel}
            </div>
          </div>
        </div>

        {email.read_at === null && (
          <Button type="button" variant="secondary" size="sm" disabled>
            {readBadgeLabel}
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

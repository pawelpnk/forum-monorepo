import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';
import {
  confirmBackdropClass,
  confirmClass,
  metaClass,
  actionsClass,
} from '../../styles/admin/AdminReportDeleteDialog';

type Props = {
  isPending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

const DELETE_REPORT_CONTENT_MESSAGE =
  'Delete this reported content and mark the report reviewed?';
const DELETING_CONTENT_LABEL = 'Deleting...';
const DELETE_CONTENT_LABEL = 'Delete content';
const CANCEL_LABEL = 'Cancel';

export function AdminReportDeleteDialog({
  isPending,
  onConfirm,
  onCancel,
}: Props) {
  const deleteContentLabel = isPending
    ? DELETING_CONTENT_LABEL
    : DELETE_CONTENT_LABEL;

  return (
    <div className={confirmBackdropClass} role="presentation">
      <Card aria-modal="true" className={confirmClass} role="dialog">
        <p className={metaClass}>{DELETE_REPORT_CONTENT_MESSAGE}</p>
        <div className={actionsClass}>
          <Button onClick={onConfirm} disabled={isPending}>
            {deleteContentLabel}
          </Button>
          <Button variant="secondary" onClick={onCancel}>
            {CANCEL_LABEL}
          </Button>
        </div>
      </Card>
    </div>
  );
}

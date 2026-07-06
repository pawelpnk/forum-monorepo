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

export function AdminReportDeleteDialog({
  isPending,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <div className={confirmBackdropClass} role="presentation">
      <Card aria-modal="true" className={confirmClass} role="dialog">
        <p className={metaClass}>
          Delete this reported content and mark the report reviewed?
        </p>
        <div className={actionsClass}>
          <Button onClick={onConfirm} disabled={isPending}>
            {isPending ? 'Deleting...' : 'Delete content'}
          </Button>
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </Card>
    </div>
  );
}

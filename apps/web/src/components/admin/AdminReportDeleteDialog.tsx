import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';

type Props = {
  isPending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

const confirmBackdropClass =
  'fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 px-4';

const confirmClass =
  'w-full max-w-md space-y-4 border-rose-200 bg-rose-50 p-4 dark:border-rose-900/70 dark:bg-rose-950/30';

const metaClass = 'text-sm text-zinc-600 dark:text-zinc-400';

const actionsClass = 'flex flex-wrap items-center gap-2';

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

import { useState } from 'react';
import type { ReportableType } from '@forum/shared';
import { useCreateReport } from '../../hooks/queries/reports/useCreateReport';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Button } from '../../ui/primitives/button/Button';

type Props = {
  reportableType: ReportableType;
  reportableId: number;
  onClose: () => void;
};

const backdropClass =
  'fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 px-4';

const modalClass =
  'w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-950';

const titleClass =
  'text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const descriptionClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const formClass = 'mt-5 space-y-4';

const labelClass = 'block text-sm font-medium text-zinc-900 dark:text-zinc-100';

const textareaClass = `mt-2 block min-h-28 w-full resize-y rounded-xl border border-zinc-300 bg-white px-3 py-2.5 
  text-sm text-zinc-900 outline-none transition placeholder:text-zinc-500 focus:border-zinc-400 
  dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-600`;

const actionsClass = 'flex items-center justify-end gap-3';

function reportableLabel(type: ReportableType) {
  if (type === 'Post') return 'forum post';
  if (type === 'LoungePost') return 'lounge post';

  return 'lounge reply';
}

export function ReportContentModal({
  reportableType,
  reportableId,
  onClose,
}: Props) {
  const [reason, setReason] = useState('');
  const createReport = useCreateReport();

  async function submitReport() {
    await createReport.mutateAsync({
      reportableType,
      reportableId,
      reason,
    });
    onClose();
  }

  return (
    <div className={backdropClass} role="presentation">
      <div
        aria-modal="true"
        className={modalClass}
        role="dialog"
        aria-labelledby="report-content-title"
      >
        <h2 id="report-content-title" className={titleClass}>
          Report {reportableLabel(reportableType)}
        </h2>
        <p className={descriptionClass}>
          Tell the moderation team what looks wrong. A reason is optional.
        </p>

        <div className={formClass}>
          {createReport.error && <ErrorState error={createReport.error} />}

          <label className={labelClass} htmlFor="report-reason">
            Reason
          </label>
          <textarea
            id="report-reason"
            className={textareaClass}
            maxLength={500}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Spam, harassment, or other concern..."
            value={reason}
            disabled={createReport.isPending}
          />

          <div className={actionsClass}>
            <Button
              variant="secondary"
              onClick={onClose}
              disabled={createReport.isPending}
            >
              Cancel
            </Button>
            <Button onClick={submitReport} disabled={createReport.isPending}>
              {createReport.isPending ? 'Reporting...' : 'Submit report'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

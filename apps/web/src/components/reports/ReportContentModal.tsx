import { useState, type ChangeEvent } from 'react';
import type { ReportableType } from '@forum/shared';
import { useCreateReport } from '../../hooks/queries/reports/useCreateReport';
import { reportableLabel } from '../../utils/reports/reportableLabel';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Button } from '../../ui/primitives/button/Button';
import {
  backdropClass,
  modalClass,
  titleClass,
  descriptionClass,
  formClass,
  labelClass,
  textareaClass,
  actionsClass,
} from '../../styles/reports/ReportContentModal';

type Props = {
  reportableType: ReportableType;
  reportableId: number;
  onClose: () => void;
};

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

  function changeReason(event: ChangeEvent<HTMLTextAreaElement>) {
    setReason(event.target.value);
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
            onChange={changeReason}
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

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

const REPORT_CONTENT_TITLE_ID = 'report-content-title';
const REPORT_REASON_INPUT_ID = 'report-reason';
const REPORT_TITLE_PREFIX = 'Report';
const REPORT_DESCRIPTION =
  'Tell the moderation team what looks wrong. A reason is optional.';
const REASON_LABEL = 'Reason';
const REASON_PLACEHOLDER = 'Spam, harassment, or other concern...';
const CANCEL_LABEL = 'Cancel';
const REPORTING_LABEL = 'Reporting...';
const SUBMIT_REPORT_LABEL = 'Submit report';

export function ReportContentModal({
  reportableType,
  reportableId,
  onClose,
}: Props) {
  const [reason, setReason] = useState('');
  const createReport = useCreateReport();
  const reportTitle = `${REPORT_TITLE_PREFIX} ${reportableLabel(reportableType)}`;
  const submitReportLabel = createReport.isPending
    ? REPORTING_LABEL
    : SUBMIT_REPORT_LABEL;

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
        aria-labelledby={REPORT_CONTENT_TITLE_ID}
      >
        <h2 id={REPORT_CONTENT_TITLE_ID} className={titleClass}>
          {reportTitle}
        </h2>
        <p className={descriptionClass}>{REPORT_DESCRIPTION}</p>

        <div className={formClass}>
          {createReport.error && <ErrorState error={createReport.error} />}

          <label className={labelClass} htmlFor={REPORT_REASON_INPUT_ID}>
            {REASON_LABEL}
          </label>
          <textarea
            id={REPORT_REASON_INPUT_ID}
            className={textareaClass}
            maxLength={500}
            onChange={changeReason}
            placeholder={REASON_PLACEHOLDER}
            value={reason}
            disabled={createReport.isPending}
          />

          <div className={actionsClass}>
            <Button
              variant="secondary"
              onClick={onClose}
              disabled={createReport.isPending}
            >
              {CANCEL_LABEL}
            </Button>
            <Button onClick={submitReport} disabled={createReport.isPending}>
              {submitReportLabel}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

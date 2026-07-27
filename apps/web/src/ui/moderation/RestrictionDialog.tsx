import type { RestrictionNotice } from '../../utils/moderation/restrictions';
import {
  formatRestrictionAreas,
  formatRestrictionExpiration,
} from '../../utils/moderation/restrictions';
import { Button } from '../primitives/button/Button';
import {
  backdropClass,
  modalClass,
  titleClass,
  messageClass,
  metaListClass,
  labelClass,
  actionsClass,
} from '../../styles/ui/moderation/RestrictionDialog';

type Props = {
  notice: RestrictionNotice;
  title: string;
  message: string;
  onClose: () => void;
};

const RESTRICTION_TITLE_ID = 'restriction-title';
const BLOCKED_AREAS_LABEL = 'Blocked areas';
const EXPIRES_LABEL = 'Expires';
const REASON_LABEL = 'Reason';
const NO_REASON_LABEL = 'No reason provided';
const CLOSE_LABEL = 'Close';

export function RestrictionDialog({ notice, title, message, onClose }: Props) {
  return (
    <div className={backdropClass}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={RESTRICTION_TITLE_ID}
        className={modalClass}
      >
        <h2 id={RESTRICTION_TITLE_ID} className={titleClass}>
          {title}
        </h2>
        <p className={messageClass}>{message}</p>

        <dl className={metaListClass}>
          <div>
            <dt className={labelClass}>{BLOCKED_AREAS_LABEL}</dt>
            <dd>{formatRestrictionAreas(notice.blocked_areas)}</dd>
          </div>
          <div>
            <dt className={labelClass}>{EXPIRES_LABEL}</dt>
            <dd>{formatRestrictionExpiration(notice)}</dd>
          </div>
          <div>
            <dt className={labelClass}>{REASON_LABEL}</dt>
            <dd>{notice.reason?.trim() || NO_REASON_LABEL}</dd>
          </div>
        </dl>

        <div className={actionsClass}>
          <Button variant="secondary" size="sm" onClick={onClose}>
            {CLOSE_LABEL}
          </Button>
        </div>
      </section>
    </div>
  );
}

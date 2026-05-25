import type { RestrictionNotice } from '../../utils/moderation/restrictions';
import {
  formatRestrictionAreas,
  formatRestrictionExpiration,
} from '../../utils/moderation/restrictions';
import { Button } from '../primitives/button/Button';

type Props = {
  notice: RestrictionNotice;
  title: string;
  message: string;
  onClose: () => void;
};

const backdropClass =
  'fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 px-4';

const modalClass = `w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl 
  dark:border-zinc-800 dark:bg-zinc-950`;

const titleClass =
  'text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const messageClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const metaListClass = 'mt-4 space-y-2 text-sm text-zinc-700 dark:text-zinc-300';

const labelClass = 'font-medium text-zinc-950 dark:text-zinc-100';

const actionsClass = 'mt-6 flex justify-end';

export function RestrictionDialog({ notice, title, message, onClose }: Props) {
  return (
    <div className={backdropClass}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="restriction-title"
        className={modalClass}
      >
        <h2 id="restriction-title" className={titleClass}>
          {title}
        </h2>
        <p className={messageClass}>{message}</p>

        <dl className={metaListClass}>
          <div>
            <dt className={labelClass}>Blocked areas</dt>
            <dd>{formatRestrictionAreas(notice.blocked_areas)}</dd>
          </div>
          <div>
            <dt className={labelClass}>Expires</dt>
            <dd>{formatRestrictionExpiration(notice)}</dd>
          </div>
          <div>
            <dt className={labelClass}>Reason</dt>
            <dd>{notice.reason?.trim() || 'No reason provided'}</dd>
          </div>
        </dl>

        <div className={actionsClass}>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </section>
    </div>
  );
}

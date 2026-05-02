import type { TopicCreationLimit } from '@forum/shared';

type Props = {
  limit: TopicCreationLimit;
};

const boxClass =
  'rounded-2xl border border-zinc-200 bg-white p-5 text-sm shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70';

const titleClass = 'font-medium text-zinc-950 dark:text-zinc-50';

const textClass = 'mt-1 text-zinc-600 dark:text-zinc-400';

export function TopicCreationLimitNotice({ limit }: Props) {
  if (limit.unlimited) {
    return (
      <div className={boxClass}>
        <div className={titleClass}>Admin mode</div>
        <p className={textClass}>You can create unlimited topics.</p>
      </div>
    );
  }

  if (limit.remaining === 0) {
    return (
      <div className={boxClass}>
        <div className={titleClass}>Daily topic limit reached</div>
        <p className={textClass}>
          You have used all {limit.limit} topics available today. Come back
          tomorrow.
        </p>
      </div>
    );
  }

  return (
    <div className={boxClass}>
      <div className={titleClass}>Daily topic limit</div>
      <p className={textClass}>
        You can create {limit.remaining} more topic
        {limit.remaining === 1 ? '' : 's'} today.
      </p>
    </div>
  );
}

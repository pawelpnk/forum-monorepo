import type { TopicCreationLimit } from '@forum/shared';
import {
  boxClass,
  titleClass,
  textClass,
} from '../../styles/topics/TopicCreationLimitNotice';

type Props = {
  limit: TopicCreationLimit;
};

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

import type { TopicCreationLimit } from '@forum/shared';
import {
  boxClass,
  titleClass,
  textClass,
} from '../../styles/topics/TopicCreationLimitNotice';

type Props = {
  limit: TopicCreationLimit;
};

const ADMIN_MODE_TITLE = 'Admin mode';
const ADMIN_MODE_MESSAGE = 'You can create unlimited topics.';
const TOPIC_LIMIT_REACHED_TITLE = 'Daily topic limit reached';
const TOPIC_LIMIT_TITLE = 'Daily topic limit';

export function TopicCreationLimitNotice({ limit }: Props) {
  if (limit.unlimited) {
    return (
      <div className={boxClass}>
        <div className={titleClass}>{ADMIN_MODE_TITLE}</div>
        <p className={textClass}>{ADMIN_MODE_MESSAGE}</p>
      </div>
    );
  }

  if (limit.remaining === 0) {
    const limitReachedMessage = `You have used all ${limit.limit} topics available today. Come back tomorrow.`;

    return (
      <div className={boxClass}>
        <div className={titleClass}>{TOPIC_LIMIT_REACHED_TITLE}</div>
        <p className={textClass}>{limitReachedMessage}</p>
      </div>
    );
  }

  const remainingPluralSuffix = limit.remaining === 1 ? '' : 's';
  const remainingLimitMessage = `You can create ${limit.remaining} more topic${remainingPluralSuffix} today.`;

  return (
    <div className={boxClass}>
      <div className={titleClass}>{TOPIC_LIMIT_TITLE}</div>
      <p className={textClass}>{remainingLimitMessage}</p>
    </div>
  );
}

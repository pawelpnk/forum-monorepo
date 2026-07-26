import type { MouseEvent } from 'react';
import type { SubscriptionItem } from '@forum/shared';
import { Button } from '../../ui/primitives/button/Button';
import {
  itemClass,
  itemHeaderClass,
  itemLinkClass,
  itemMetaClass,
} from '../../styles/profile/ProfileSubscriptionItem';

type Props = {
  isPending: boolean;
  item: SubscriptionItem;
  onOpenUrl: (event: MouseEvent<HTMLAnchorElement>, url: string) => void;
  onUnfollow: (item: SubscriptionItem) => void;
};

const UNFOLLOW_LABEL = 'Unfollow';
const UNREAD_SUFFIX = 'unread';

export function ProfileSubscriptionItem({
  isPending,
  item,
  onOpenUrl,
  onUnfollow,
}: Props) {
  function openCurrentUrl(event: MouseEvent<HTMLAnchorElement>) {
    onOpenUrl(event, item.last_target_url);
  }

  function unfollowCurrentItem() {
    onUnfollow(item);
  }

  return (
    <li className={itemClass}>
      <div className={itemHeaderClass}>
        <div>
          <a
            href={item.last_target_url}
            className={itemLinkClass}
            onClick={openCurrentUrl}
          >
            {item.title ?? item.excerpt ?? `${item.type} #${item.id}`}
          </a>
          <div className={itemMetaClass}>
            {item.unread_count} {UNREAD_SUFFIX}
          </div>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={unfollowCurrentItem}
          disabled={isPending}
        >
          {UNFOLLOW_LABEL}
        </Button>
      </div>
    </li>
  );
}

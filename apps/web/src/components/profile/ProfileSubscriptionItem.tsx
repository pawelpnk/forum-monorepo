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

export function ProfileSubscriptionItem({
  isPending,
  item,
  onOpenUrl,
  onUnfollow,
}: Props) {
  return (
    <li className={itemClass}>
      <div className={itemHeaderClass}>
        <div>
          <a
            href={item.last_target_url}
            className={itemLinkClass}
            onClick={(event) => onOpenUrl(event, item.last_target_url)}
          >
            {item.title ?? item.excerpt ?? `${item.type} #${item.id}`}
          </a>
          <div className={itemMetaClass}>{item.unread_count} unread</div>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => onUnfollow(item)}
          disabled={isPending}
        >
          Unfollow
        </Button>
      </div>
    </li>
  );
}

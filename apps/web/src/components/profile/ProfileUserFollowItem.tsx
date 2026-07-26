import type { MouseEvent } from 'react';
import type { UserFollow } from '@forum/shared';
import { Button } from '../../ui/primitives/button/Button';
import {
  itemClass,
  itemHeaderClass,
  itemLinkClass,
  itemMetaClass,
} from '../../styles/profile/ProfileUserFollowItem';

type Props = {
  isPending: boolean;
  item: UserFollow;
  onOpenUrl: (event: MouseEvent<HTMLAnchorElement>, url: string) => void;
  onUnfollow: (item: UserFollow) => void;
};

const UNFOLLOW_USER_LABEL = 'Unfollow user';

export function ProfileUserFollowItem({
  isPending,
  item,
  onOpenUrl,
  onUnfollow,
}: Props) {
  function openCurrentUrl(event: MouseEvent<HTMLAnchorElement>) {
    onOpenUrl(event, item.url);
  }

  function unfollowCurrentUser() {
    onUnfollow(item);
  }

  return (
    <li className={itemClass}>
      <div className={itemHeaderClass}>
        <div>
          <a href={item.url} className={itemLinkClass} onClick={openCurrentUrl}>
            {item.username}
          </a>
          <div className={itemMetaClass}>{item.role}</div>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={unfollowCurrentUser}
          disabled={isPending}
        >
          {UNFOLLOW_USER_LABEL}
        </Button>
      </div>
    </li>
  );
}

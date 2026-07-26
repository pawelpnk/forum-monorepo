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
  return (
    <li className={itemClass}>
      <div className={itemHeaderClass}>
        <div>
          <a
            href={item.url}
            className={itemLinkClass}
            onClick={(event) => onOpenUrl(event, item.url)}
          >
            {item.username}
          </a>
          <div className={itemMetaClass}>{item.role}</div>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => onUnfollow(item)}
          disabled={isPending}
        >
          {UNFOLLOW_USER_LABEL}
        </Button>
      </div>
    </li>
  );
}

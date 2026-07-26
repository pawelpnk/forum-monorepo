import type { MouseEvent } from 'react';
import type { BookmarkItem } from '@forum/shared';
import { Button } from '../../ui/primitives/button/Button';
import {
  itemClass,
  itemHeaderClass,
  itemLinkClass,
  itemMetaClass,
} from '../../styles/profile/ProfileBookmarkItem';

type Props = {
  isPending: boolean;
  item: BookmarkItem;
  onOpenUrl: (event: MouseEvent<HTMLAnchorElement>, url: string) => void;
  onUnsave: (item: BookmarkItem) => void;
};

const UNSAVE_LABEL = 'Unsave';

export function ProfileBookmarkItem({
  isPending,
  item,
  onOpenUrl,
  onUnsave,
}: Props) {
  function openCurrentUrl(event: MouseEvent<HTMLAnchorElement>) {
    onOpenUrl(event, item.url);
  }

  function unsaveCurrentItem() {
    onUnsave(item);
  }

  return (
    <li className={itemClass}>
      <div className={itemHeaderClass}>
        <div>
          <a href={item.url} className={itemLinkClass} onClick={openCurrentUrl}>
            {item.title ?? item.excerpt ?? `${item.type} #${item.id}`}
          </a>
          {item.excerpt && <div className={itemMetaClass}>{item.excerpt}</div>}
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={unsaveCurrentItem}
          disabled={isPending}
        >
          {UNSAVE_LABEL}
        </Button>
      </div>
    </li>
  );
}

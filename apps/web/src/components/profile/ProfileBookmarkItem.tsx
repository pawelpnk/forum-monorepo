import type { MouseEvent } from 'react';
import type { BookmarkItem } from '@forum/shared';
import { Button } from '../../ui/primitives/button/Button';

type Props = {
  isPending: boolean;
  item: BookmarkItem;
  onOpenUrl: (event: MouseEvent<HTMLAnchorElement>, url: string) => void;
  onUnsave: (item: BookmarkItem) => void;
};

const itemClass =
  'rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950';

const itemHeaderClass = 'flex items-start justify-between gap-3';

const itemLinkClass =
  'font-medium text-zinc-900 transition hover:text-black dark:text-zinc-100 dark:hover:text-white';

const itemMetaClass = 'mt-1 text-sm text-zinc-600 dark:text-zinc-400';

export function ProfileBookmarkItem({
  isPending,
  item,
  onOpenUrl,
  onUnsave,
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
            {item.title ?? item.excerpt ?? `${item.type} #${item.id}`}
          </a>
          {item.excerpt && <div className={itemMetaClass}>{item.excerpt}</div>}
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => onUnsave(item)}
          disabled={isPending}
        >
          Unsave
        </Button>
      </div>
    </li>
  );
}

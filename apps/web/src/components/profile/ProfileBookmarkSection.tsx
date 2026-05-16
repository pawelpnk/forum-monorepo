import type { MouseEvent } from 'react';
import type { BookmarkItem } from '@forum/shared';
import { ProfileBookmarkItem } from './ProfileBookmarkItem';

type Props = {
  isPending: boolean;
  items: BookmarkItem[];
  onOpenUrl: (event: MouseEvent<HTMLAnchorElement>, url: string) => void;
  onUnsave: (item: BookmarkItem) => void;
  title: string;
};

const sectionClass = 'space-y-3';

const sectionTitleClass =
  'text-base font-semibold text-zinc-950 dark:text-zinc-50';

const itemListClass = 'space-y-2';

const emptyClass = 'text-sm text-zinc-500 dark:text-zinc-500';

export function ProfileBookmarkSection({
  isPending,
  items,
  onOpenUrl,
  onUnsave,
  title,
}: Props) {
  return (
    <section className={sectionClass}>
      <h2 className={sectionTitleClass}>{title}</h2>
      {items.length ? (
        <ul className={itemListClass}>
          {items.map((item) => (
            <ProfileBookmarkItem
              key={`${item.type}-${item.id}`}
              isPending={isPending}
              item={item}
              onOpenUrl={onOpenUrl}
              onUnsave={onUnsave}
            />
          ))}
        </ul>
      ) : (
        <p className={emptyClass}>Nothing saved yet.</p>
      )}
    </section>
  );
}

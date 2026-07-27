import type { MouseEvent } from 'react';
import type { BookmarkItem } from '@forum/shared';
import { ProfileBookmarkItem } from './ProfileBookmarkItem';
import {
  sectionClass,
  sectionTitleClass,
  itemListClass,
  emptyClass,
} from '../../styles/profile/ProfileBookmarkSection';

type Props = {
  isPending: boolean;
  items: BookmarkItem[];
  onOpenUrl: (event: MouseEvent<HTMLAnchorElement>, url: string) => void;
  onUnsave: (item: BookmarkItem) => void;
  title: string;
};

const EMPTY_BOOKMARKS_LABEL = 'Nothing saved yet.';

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
        <p className={emptyClass}>{EMPTY_BOOKMARKS_LABEL}</p>
      )}
    </section>
  );
}

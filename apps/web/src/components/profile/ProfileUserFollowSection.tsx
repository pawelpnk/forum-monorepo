import type { MouseEvent } from 'react';
import type { UserFollow } from '@forum/shared';
import { ProfileUserFollowItem } from './ProfileUserFollowItem';
import {
  sectionClass,
  sectionTitleClass,
  itemListClass,
  emptyClass,
} from '../../styles/profile/ProfileUserFollowSection';

type Props = {
  isPending: boolean;
  items: UserFollow[];
  onOpenUrl: (event: MouseEvent<HTMLAnchorElement>, url: string) => void;
  onUnfollow: (item: UserFollow) => void;
  title: string;
};

const EMPTY_USER_FOLLOWS_LABEL = 'No followed users yet.';

export function ProfileUserFollowSection({
  isPending,
  items,
  onOpenUrl,
  onUnfollow,
  title,
}: Props) {
  return (
    <section className={sectionClass}>
      <h2 className={sectionTitleClass}>{title}</h2>
      {items.length ? (
        <ul className={itemListClass}>
          {items.map((item) => (
            <ProfileUserFollowItem
              key={item.id}
              isPending={isPending}
              item={item}
              onOpenUrl={onOpenUrl}
              onUnfollow={onUnfollow}
            />
          ))}
        </ul>
      ) : (
        <p className={emptyClass}>{EMPTY_USER_FOLLOWS_LABEL}</p>
      )}
    </section>
  );
}

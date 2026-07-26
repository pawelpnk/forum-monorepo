import type { MouseEvent } from 'react';
import type { SubscriptionItem } from '@forum/shared';
import { ProfileSubscriptionItem } from './ProfileSubscriptionItem';
import {
  sectionClass,
  sectionTitleClass,
  itemListClass,
  emptyClass,
} from '../../styles/profile/ProfileSubscriptionSection';

type Props = {
  isPending: boolean;
  items: SubscriptionItem[];
  onOpenUrl: (event: MouseEvent<HTMLAnchorElement>, url: string) => void;
  onUnfollow: (item: SubscriptionItem) => void;
  title: string;
};

const EMPTY_SUBSCRIPTIONS_LABEL = 'Nothing followed yet.';

export function ProfileSubscriptionSection({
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
            <ProfileSubscriptionItem
              key={`${item.type}-${item.id}`}
              isPending={isPending}
              item={item}
              onOpenUrl={onOpenUrl}
              onUnfollow={onUnfollow}
            />
          ))}
        </ul>
      ) : (
        <p className={emptyClass}>{EMPTY_SUBSCRIPTIONS_LABEL}</p>
      )}
    </section>
  );
}

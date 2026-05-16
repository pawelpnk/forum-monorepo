import type { MouseEvent } from 'react';
import type { SubscriptionItem } from '@forum/shared';
import { ProfileSubscriptionItem } from './ProfileSubscriptionItem';

type Props = {
  isPending: boolean;
  items: SubscriptionItem[];
  onOpenUrl: (event: MouseEvent<HTMLAnchorElement>, url: string) => void;
  onUnfollow: (item: SubscriptionItem) => void;
  title: string;
};

const sectionClass = 'space-y-3';

const sectionTitleClass =
  'text-base font-semibold text-zinc-950 dark:text-zinc-50';

const itemListClass = 'space-y-2';

const emptyClass = 'text-sm text-zinc-500 dark:text-zinc-500';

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
        <p className={emptyClass}>Nothing followed yet.</p>
      )}
    </section>
  );
}

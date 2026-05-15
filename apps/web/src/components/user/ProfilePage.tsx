import type { MouseEvent } from 'react';
import type { BookmarkItem, SubscriptionItem, UserFollow } from '@forum/shared';
import { useNavigate } from '@tanstack/react-router';
import { useAuth } from '../../ui/auth/useAuth';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
import { Card } from '../../ui/primitives/card/Card';
import { Button } from '../../ui/primitives/button/Button';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { useBookmarks } from '../../hooks/queries/bookmarks/useBookmarks';
import { useDeleteBookmark } from '../../hooks/queries/bookmarks/useDeleteBookmark';
import { useSubscriptions } from '../../hooks/queries/subscriptions/useSubscriptions';
import { useDeleteSubscription } from '../../hooks/queries/subscriptions/useDeleteSubscription';
import { useUserFollows } from '../../hooks/queries/userFollows/useUserFollows';
import { useDeleteUserFollow } from '../../hooks/queries/userFollows/useDeleteUserFollow';
import { parseSearchResultUrl } from '../../utils/search/search';

const pageClass = 'mx-auto w-full max-w-2xl';

const headerClass = 'mb-6';

const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const listClass = 'space-y-4';

const fieldCardClass =
  'rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950';

const labelClass =
  'text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-500';

const valueClass = 'mt-1 text-zinc-900 dark:text-zinc-100';

const sectionsClass = 'mt-6 space-y-6';

const sectionClass = 'space-y-3';

const sectionTitleClass =
  'text-base font-semibold text-zinc-950 dark:text-zinc-50';

const itemListClass = 'space-y-2';

const itemClass =
  'rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950';

const itemHeaderClass = 'flex items-start justify-between gap-3';

const itemLinkClass =
  'font-medium text-zinc-900 transition hover:text-black dark:text-zinc-100 dark:hover:text-white';

const itemMetaClass = 'mt-1 text-sm text-zinc-600 dark:text-zinc-400';

const emptyClass = 'text-sm text-zinc-500 dark:text-zinc-500';

export function ProfilePage() {
  const { user, status } = useAuth();
  const navigate = useNavigate();
  const isAuthenticated = status === 'authenticated';
  const bookmarks = useBookmarks(isAuthenticated);
  const subscriptions = useSubscriptions(isAuthenticated);
  const userFollows = useUserFollows(isAuthenticated);
  const deleteBookmark = useDeleteBookmark();
  const deleteSubscription = useDeleteSubscription();
  const deleteUserFollow = useDeleteUserFollow();

  const error =
    bookmarks.error ??
    subscriptions.error ??
    userFollows.error ??
    deleteBookmark.error ??
    deleteSubscription.error ??
    deleteUserFollow.error;

  function openUrl(event: MouseEvent<HTMLAnchorElement>, url: string) {
    const navigation = parseSearchResultUrl(url);
    if (!navigation) return;

    event.preventDefault();
    void navigate(navigation);
  }

  function renderBookmarkItem(item: BookmarkItem) {
    return (
      <li key={`${item.type}-${item.id}`} className={itemClass}>
        <div className={itemHeaderClass}>
          <div>
            <a
              href={item.url}
              className={itemLinkClass}
              onClick={(event) => openUrl(event, item.url)}
            >
              {item.title ?? item.excerpt ?? `${item.type} #${item.id}`}
            </a>
            {item.excerpt && (
              <div className={itemMetaClass}>{item.excerpt}</div>
            )}
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              deleteBookmark.mutate({
                bookmarkableType: item.type,
                bookmarkableId: item.id,
              })
            }
            disabled={deleteBookmark.isPending}
          >
            Unsave
          </Button>
        </div>
      </li>
    );
  }

  function renderSubscriptionItem(item: SubscriptionItem) {
    return (
      <li key={`${item.type}-${item.id}`} className={itemClass}>
        <div className={itemHeaderClass}>
          <div>
            <a
              href={item.last_target_url}
              className={itemLinkClass}
              onClick={(event) => openUrl(event, item.last_target_url)}
            >
              {item.title ?? item.excerpt ?? `${item.type} #${item.id}`}
            </a>
            <div className={itemMetaClass}>{item.unread_count} unread</div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              deleteSubscription.mutate({
                subscribableType: item.type,
                subscribableId: item.id,
              })
            }
            disabled={deleteSubscription.isPending}
          >
            Unfollow
          </Button>
        </div>
      </li>
    );
  }

  function renderUserFollowItem(item: UserFollow) {
    return (
      <li key={item.id} className={itemClass}>
        <div className={itemHeaderClass}>
          <div>
            <a
              href={item.url}
              className={itemLinkClass}
              onClick={(event) => openUrl(event, item.url)}
            >
              {item.username}
            </a>
            <div className={itemMetaClass}>{item.role}</div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              deleteUserFollow.mutate({
                followedId: item.id,
              })
            }
            disabled={deleteUserFollow.isPending}
          >
            Unfollow user
          </Button>
        </div>
      </li>
    );
  }

  function renderBookmarkSection(title: string, items: BookmarkItem[]) {
    return (
      <section className={sectionClass}>
        <h2 className={sectionTitleClass}>{title}</h2>
        {items.length ? (
          <ul className={itemListClass}>{items.map(renderBookmarkItem)}</ul>
        ) : (
          <p className={emptyClass}>Nothing saved yet.</p>
        )}
      </section>
    );
  }

  function renderSubscriptionSection(title: string, items: SubscriptionItem[]) {
    return (
      <section className={sectionClass}>
        <h2 className={sectionTitleClass}>{title}</h2>
        {items.length ? (
          <ul className={itemListClass}>{items.map(renderSubscriptionItem)}</ul>
        ) : (
          <p className={emptyClass}>Nothing followed yet.</p>
        )}
      </section>
    );
  }

  function renderUserFollowSection(title: string, items: UserFollow[]) {
    return (
      <section className={sectionClass}>
        <h2 className={sectionTitleClass}>{title}</h2>
        {items.length ? (
          <ul className={itemListClass}>{items.map(renderUserFollowItem)}</ul>
        ) : (
          <p className={emptyClass}>No followed users yet.</p>
        )}
      </section>
    );
  }

  return (
    <AuthenticatedOnly>
      <div className={pageClass}>
        <Card className="p-6 sm:p-8">
          <div className={headerClass}>
            <h1 className={titleClass}>Profile</h1>
            <p className={subtitleClass}>Your account details.</p>
          </div>

          {user && (
            <div className={listClass}>
              <div className={fieldCardClass}>
                <div className={labelClass}>Username</div>
                <div className={valueClass}>{user.username}</div>
              </div>

              <div className={fieldCardClass}>
                <div className={labelClass}>Email</div>
                <div className={valueClass}>{user.email}</div>
              </div>
            </div>
          )}

          {error && <ErrorState error={error} />}

          {(bookmarks.isLoading ||
            subscriptions.isLoading ||
            userFollows.isLoading) && (
            <p className={itemMetaClass}>Loading saved and followed items...</p>
          )}

          {!bookmarks.isLoading &&
            !subscriptions.isLoading &&
            !userFollows.isLoading && (
              <div className={sectionsClass}>
                {renderBookmarkSection(
                  'Saved topics',
                  bookmarks.data?.topics ?? [],
                )}
                {renderBookmarkSection(
                  'Saved forum posts',
                  bookmarks.data?.posts ?? [],
                )}
                {renderBookmarkSection(
                  'Saved lounge posts',
                  bookmarks.data?.lounge_posts ?? [],
                )}
                {renderBookmarkSection(
                  'Saved lounge replies',
                  bookmarks.data?.lounge_replies ?? [],
                )}
                {renderSubscriptionSection(
                  'Followed topics',
                  subscriptions.data?.topics ?? [],
                )}
                {renderSubscriptionSection(
                  'Followed lounge posts',
                  subscriptions.data?.lounge_posts ?? [],
                )}
                {renderUserFollowSection(
                  'Followed users',
                  userFollows.data?.users ?? [],
                )}
              </div>
            )}
        </Card>
      </div>
    </AuthenticatedOnly>
  );
}

import type { MouseEvent } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useAuth } from '../../ui/auth/useAuth';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
import { Card } from '../../ui/primitives/card/Card';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { useBookmarks } from '../../hooks/queries/bookmarks/useBookmarks';
import { useDeleteBookmark } from '../../hooks/queries/bookmarks/useDeleteBookmark';
import { useSubscriptions } from '../../hooks/queries/subscriptions/useSubscriptions';
import { useDeleteSubscription } from '../../hooks/queries/subscriptions/useDeleteSubscription';
import { useUserFollows } from '../../hooks/queries/userFollows/useUserFollows';
import { useDeleteUserFollow } from '../../hooks/queries/userFollows/useDeleteUserFollow';
import { parseSearchResultUrl } from '../../utils/search/search';
import { ProfileBookmarkSection } from '../profile/ProfileBookmarkSection';
import { ProfileField } from '../profile/ProfileField';
import { ProfileSubscriptionSection } from '../profile/ProfileSubscriptionSection';
import { ProfileUserFollowSection } from '../profile/ProfileUserFollowSection';

const pageClass = 'mx-auto w-full max-w-2xl';

const headerClass = 'mb-6';

const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const listClass = 'space-y-4';

const sectionsClass = 'mt-6 space-y-6';

const itemMetaClass = 'mt-1 text-sm text-zinc-600 dark:text-zinc-400';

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
              <ProfileField label="Username" value={user.username} />
              <ProfileField label="Email" value={user.email} />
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
                <ProfileBookmarkSection
                  isPending={deleteBookmark.isPending}
                  items={bookmarks.data?.topics ?? []}
                  onOpenUrl={openUrl}
                  onUnsave={(item) =>
                    deleteBookmark.mutate({
                      bookmarkableType: item.type,
                      bookmarkableId: item.id,
                    })
                  }
                  title="Saved topics"
                />
                <ProfileBookmarkSection
                  isPending={deleteBookmark.isPending}
                  items={bookmarks.data?.posts ?? []}
                  onOpenUrl={openUrl}
                  onUnsave={(item) =>
                    deleteBookmark.mutate({
                      bookmarkableType: item.type,
                      bookmarkableId: item.id,
                    })
                  }
                  title="Saved forum posts"
                />
                <ProfileBookmarkSection
                  isPending={deleteBookmark.isPending}
                  items={bookmarks.data?.lounge_posts ?? []}
                  onOpenUrl={openUrl}
                  onUnsave={(item) =>
                    deleteBookmark.mutate({
                      bookmarkableType: item.type,
                      bookmarkableId: item.id,
                    })
                  }
                  title="Saved lounge posts"
                />
                <ProfileBookmarkSection
                  isPending={deleteBookmark.isPending}
                  items={bookmarks.data?.lounge_replies ?? []}
                  onOpenUrl={openUrl}
                  onUnsave={(item) =>
                    deleteBookmark.mutate({
                      bookmarkableType: item.type,
                      bookmarkableId: item.id,
                    })
                  }
                  title="Saved lounge replies"
                />
                <ProfileSubscriptionSection
                  isPending={deleteSubscription.isPending}
                  items={subscriptions.data?.topics ?? []}
                  onOpenUrl={openUrl}
                  onUnfollow={(item) =>
                    deleteSubscription.mutate({
                      subscribableType: item.type,
                      subscribableId: item.id,
                    })
                  }
                  title="Followed topics"
                />
                <ProfileSubscriptionSection
                  isPending={deleteSubscription.isPending}
                  items={subscriptions.data?.lounge_posts ?? []}
                  onOpenUrl={openUrl}
                  onUnfollow={(item) =>
                    deleteSubscription.mutate({
                      subscribableType: item.type,
                      subscribableId: item.id,
                    })
                  }
                  title="Followed lounge posts"
                />
                <ProfileUserFollowSection
                  isPending={deleteUserFollow.isPending}
                  items={userFollows.data?.users ?? []}
                  onOpenUrl={openUrl}
                  onUnfollow={(item) =>
                    deleteUserFollow.mutate({
                      followedId: item.id,
                    })
                  }
                  title="Followed users"
                />
              </div>
            )}
        </Card>
      </div>
    </AuthenticatedOnly>
  );
}

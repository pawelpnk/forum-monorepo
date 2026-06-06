import { type ChangeEvent, type MouseEvent, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useAuth } from '../../ui/auth/useAuth';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
import { Card } from '../../ui/primitives/card/Card';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Avatar } from '../../ui/media/Avatar';
import { AvatarCropModal } from '../../ui/media/AvatarCropModal';
import { useBookmarks } from '../../hooks/queries/bookmarks/useBookmarks';
import { useDeleteBookmark } from '../../hooks/queries/bookmarks/useDeleteBookmark';
import { useSubscriptions } from '../../hooks/queries/subscriptions/useSubscriptions';
import { useDeleteSubscription } from '../../hooks/queries/subscriptions/useDeleteSubscription';
import { useUserFollows } from '../../hooks/queries/userFollows/useUserFollows';
import { useDeleteUserFollow } from '../../hooks/queries/userFollows/useDeleteUserFollow';
import { useUploadAvatar } from '../../hooks/queries/account/useUploadAvatar';
import { useDeleteAvatar } from '../../hooks/queries/account/useDeleteAvatar';
import { parseSearchResultUrl } from '../../utils/search/search';
import { ProfileBookmarkSection } from '../profile/ProfileBookmarkSection';
import { ProfileField } from '../profile/ProfileField';
import { ProfileSubscriptionSection } from '../profile/ProfileSubscriptionSection';
import { ProfileUserFollowSection } from '../profile/ProfileUserFollowSection';
import { EmailTwoFactorSettingsCard } from './EmailTwoFactorSettingsCard';

const pageClass = 'mx-auto w-full max-w-2xl';
const cardClass = 'p-6 sm:p-8';

const headerClass = 'mb-6';

const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';

const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const listClass = 'space-y-4';
const avatarSectionClass =
  'mb-6 flex flex-wrap items-center gap-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900';
const avatarActionsClass = 'flex flex-wrap items-center gap-2';
const avatarInputClass = 'sr-only';
const avatarUploadLabelClass =
  'inline-flex cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900';

const sectionsClass = 'mt-6 space-y-6';

const itemMetaClass = 'mt-1 text-sm text-zinc-600 dark:text-zinc-400';
const securitySectionClass = 'mt-6 space-y-3';
const sectionTitleClass =
  'text-lg font-semibold text-zinc-950 dark:text-zinc-50';

export function ProfilePage() {
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const { user, status } = useAuth();
  const navigate = useNavigate();
  const isAuthenticated = status === 'authenticated';
  const bookmarks = useBookmarks(isAuthenticated);
  const subscriptions = useSubscriptions(isAuthenticated);
  const userFollows = useUserFollows(isAuthenticated);
  const deleteBookmark = useDeleteBookmark();
  const deleteSubscription = useDeleteSubscription();
  const deleteUserFollow = useDeleteUserFollow();
  const uploadAvatar = useUploadAvatar();
  const deleteAvatar = useDeleteAvatar();

  const error =
    bookmarks.error ??
    subscriptions.error ??
    userFollows.error ??
    deleteBookmark.error ??
    deleteSubscription.error ??
    deleteUserFollow.error ??
    uploadAvatar.error ??
    deleteAvatar.error;

  function openUrl(event: MouseEvent<HTMLAnchorElement>, url: string) {
    const navigation = parseSearchResultUrl(url);
    if (!navigation) return;

    event.preventDefault();
    void navigate(navigation);
  }

  function handleAvatarFile(event: ChangeEvent<HTMLInputElement>) {
    const selectedFile = event.target.files?.[0] ?? null;

    if (selectedFile) setAvatarFile(selectedFile);
    event.target.value = '';
  }

  return (
    <AuthenticatedOnly>
      <div className={pageClass}>
        <Card className={cardClass}>
          <div className={headerClass}>
            <h1 className={titleClass}>Profile</h1>
            <p className={subtitleClass}>Your account details.</p>
          </div>

          {user && (
            <>
              <div className={avatarSectionClass}>
                <Avatar user={user} size="lg" />
                <div className={avatarActionsClass}>
                  <label
                    htmlFor="avatar-upload"
                    className={avatarUploadLabelClass}
                  >
                    Upload avatar
                  </label>
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/jpeg,image/png"
                    className={avatarInputClass}
                    onChange={handleAvatarFile}
                    disabled={uploadAvatar.isPending}
                  />
                  {user.avatar_url && (
                    <button
                      type="button"
                      className={avatarUploadLabelClass}
                      onClick={() => deleteAvatar.mutate()}
                      disabled={deleteAvatar.isPending}
                    >
                      Remove avatar
                    </button>
                  )}
                </div>
              </div>

              <div className={listClass}>
                <ProfileField label="Username" value={user.username} />
                <ProfileField label="Email" value={user.email} />
              </div>

              <div className={securitySectionClass}>
                <h2 className={sectionTitleClass}>Security</h2>
                <EmailTwoFactorSettingsCard user={user} />
              </div>
            </>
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

        <AvatarCropModal
          file={avatarFile}
          isPending={uploadAvatar.isPending}
          onCancel={() => setAvatarFile(null)}
          onConfirm={(crop) => {
            if (!avatarFile) return;

            uploadAvatar.mutate(
              { file: avatarFile, crop },
              { onSuccess: () => setAvatarFile(null) },
            );
          }}
        />
      </div>
    </AuthenticatedOnly>
  );
}

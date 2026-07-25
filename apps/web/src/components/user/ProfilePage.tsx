import { type ChangeEvent, type MouseEvent, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useAuthAccess } from '../../ui/auth/useAuthAccess';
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
import { ProfileSubscriptionSection } from '../profile/ProfileSubscriptionSection';
import { ProfileUserFollowSection } from '../profile/ProfileUserFollowSection';
import { EmailTwoFactorSettingsCard } from './EmailTwoFactorSettingsCard';
import {
  fieldCardClass,
  labelClass,
  valueClass,
} from '../../styles/profile/ProfileField';
import {
  pageClass,
  cardClass,
  headerClass,
  titleClass,
  subtitleClass,
  listClass,
  avatarSectionClass,
  avatarActionsClass,
  avatarInputClass,
  avatarUploadLabelClass,
  sectionsClass,
  itemMetaClass,
  securitySectionClass,
  sectionTitleClass,
} from '../../styles/user/ProfilePage';

export function ProfilePage() {
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const { user, isAuthenticated } = useAuthAccess();
  const navigate = useNavigate();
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
                <div className={fieldCardClass}>
                  <div className={labelClass}>Username</div>
                  <div className={valueClass}>{user.username}</div>
                </div>
                <div className={fieldCardClass}>
                  <div className={labelClass}>Email</div>
                  <div className={valueClass}>{user.email}</div>
                </div>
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

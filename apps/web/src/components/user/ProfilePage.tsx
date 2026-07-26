import { type ChangeEvent, type MouseEvent, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import type {
  BookmarkItem,
  SubscriptionItem,
  UploadAvatarCrop,
  UserFollow,
} from '@forum/shared';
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

const AVATAR_UPLOAD_INPUT_ID = 'avatar-upload';
const AVATAR_ACCEPTED_TYPES = 'image/jpeg,image/png';
const PROFILE_TITLE = 'Profile';
const PROFILE_SUBTITLE = 'Your account details.';
const UPLOAD_AVATAR_LABEL = 'Upload avatar';
const REMOVE_AVATAR_LABEL = 'Remove avatar';
const USERNAME_LABEL = 'Username';
const EMAIL_LABEL = 'Email';
const SECURITY_TITLE = 'Security';
const LOADING_PROFILE_ITEMS_LABEL = 'Loading saved and followed items...';
const SAVED_TOPICS_TITLE = 'Saved topics';
const SAVED_FORUM_POSTS_TITLE = 'Saved forum posts';
const SAVED_LOUNGE_POSTS_TITLE = 'Saved lounge posts';
const SAVED_LOUNGE_REPLIES_TITLE = 'Saved lounge replies';
const FOLLOWED_TOPICS_TITLE = 'Followed topics';
const FOLLOWED_LOUNGE_POSTS_TITLE = 'Followed lounge posts';
const FOLLOWED_USERS_TITLE = 'Followed users';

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
  const isLoadingProfileItems =
    bookmarks.isLoading || subscriptions.isLoading || userFollows.isLoading;
  const savedTopics = bookmarks.data?.topics ?? [];
  const savedPosts = bookmarks.data?.posts ?? [];
  const savedLoungePosts = bookmarks.data?.lounge_posts ?? [];
  const savedLoungeReplies = bookmarks.data?.lounge_replies ?? [];
  const followedTopics = subscriptions.data?.topics ?? [];
  const followedLoungePosts = subscriptions.data?.lounge_posts ?? [];
  const followedUsers = userFollows.data?.users ?? [];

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

  function unsaveBookmark(item: BookmarkItem) {
    deleteBookmark.mutate({
      bookmarkableType: item.type,
      bookmarkableId: item.id,
    });
  }

  function unfollowSubscription(item: SubscriptionItem) {
    deleteSubscription.mutate({
      subscribableType: item.type,
      subscribableId: item.id,
    });
  }

  function unfollowUser(item: UserFollow) {
    deleteUserFollow.mutate({
      followedId: item.id,
    });
  }

  function removeAvatar() {
    deleteAvatar.mutate();
  }

  function cancelAvatarCrop() {
    setAvatarFile(null);
  }

  function confirmAvatarCrop(crop: UploadAvatarCrop) {
    if (!avatarFile) return;

    uploadAvatar.mutate(
      { file: avatarFile, crop },
      { onSuccess: cancelAvatarCrop },
    );
  }

  return (
    <AuthenticatedOnly>
      <div className={pageClass}>
        <Card className={cardClass}>
          <div className={headerClass}>
            <h1 className={titleClass}>{PROFILE_TITLE}</h1>
            <p className={subtitleClass}>{PROFILE_SUBTITLE}</p>
          </div>

          {user && (
            <>
              <div className={avatarSectionClass}>
                <Avatar user={user} size="lg" />
                <div className={avatarActionsClass}>
                  <label
                    htmlFor={AVATAR_UPLOAD_INPUT_ID}
                    className={avatarUploadLabelClass}
                  >
                    {UPLOAD_AVATAR_LABEL}
                  </label>
                  <input
                    id={AVATAR_UPLOAD_INPUT_ID}
                    type="file"
                    accept={AVATAR_ACCEPTED_TYPES}
                    className={avatarInputClass}
                    onChange={handleAvatarFile}
                    disabled={uploadAvatar.isPending}
                  />
                  {user.avatar_url && (
                    <button
                      type="button"
                      className={avatarUploadLabelClass}
                      onClick={removeAvatar}
                      disabled={deleteAvatar.isPending}
                    >
                      {REMOVE_AVATAR_LABEL}
                    </button>
                  )}
                </div>
              </div>

              <div className={listClass}>
                <div className={fieldCardClass}>
                  <div className={labelClass}>{USERNAME_LABEL}</div>
                  <div className={valueClass}>{user.username}</div>
                </div>
                <div className={fieldCardClass}>
                  <div className={labelClass}>{EMAIL_LABEL}</div>
                  <div className={valueClass}>{user.email}</div>
                </div>
              </div>

              <div className={securitySectionClass}>
                <h2 className={sectionTitleClass}>{SECURITY_TITLE}</h2>
                <EmailTwoFactorSettingsCard user={user} />
              </div>
            </>
          )}

          {error && <ErrorState error={error} />}

          {isLoadingProfileItems && (
            <p className={itemMetaClass}>{LOADING_PROFILE_ITEMS_LABEL}</p>
          )}

          {!isLoadingProfileItems && (
            <div className={sectionsClass}>
              <ProfileBookmarkSection
                isPending={deleteBookmark.isPending}
                items={savedTopics}
                onOpenUrl={openUrl}
                onUnsave={unsaveBookmark}
                title={SAVED_TOPICS_TITLE}
              />
              <ProfileBookmarkSection
                isPending={deleteBookmark.isPending}
                items={savedPosts}
                onOpenUrl={openUrl}
                onUnsave={unsaveBookmark}
                title={SAVED_FORUM_POSTS_TITLE}
              />
              <ProfileBookmarkSection
                isPending={deleteBookmark.isPending}
                items={savedLoungePosts}
                onOpenUrl={openUrl}
                onUnsave={unsaveBookmark}
                title={SAVED_LOUNGE_POSTS_TITLE}
              />
              <ProfileBookmarkSection
                isPending={deleteBookmark.isPending}
                items={savedLoungeReplies}
                onOpenUrl={openUrl}
                onUnsave={unsaveBookmark}
                title={SAVED_LOUNGE_REPLIES_TITLE}
              />
              <ProfileSubscriptionSection
                isPending={deleteSubscription.isPending}
                items={followedTopics}
                onOpenUrl={openUrl}
                onUnfollow={unfollowSubscription}
                title={FOLLOWED_TOPICS_TITLE}
              />
              <ProfileSubscriptionSection
                isPending={deleteSubscription.isPending}
                items={followedLoungePosts}
                onOpenUrl={openUrl}
                onUnfollow={unfollowSubscription}
                title={FOLLOWED_LOUNGE_POSTS_TITLE}
              />
              <ProfileUserFollowSection
                isPending={deleteUserFollow.isPending}
                items={followedUsers}
                onOpenUrl={openUrl}
                onUnfollow={unfollowUser}
                title={FOLLOWED_USERS_TITLE}
              />
            </div>
          )}
        </Card>

        <AvatarCropModal
          file={avatarFile}
          isPending={uploadAvatar.isPending}
          onCancel={cancelAvatarCrop}
          onConfirm={confirmAvatarCrop}
        />
      </div>
    </AuthenticatedOnly>
  );
}

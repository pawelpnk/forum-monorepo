import type { LoungePost } from '@forum/shared';
import {
  BookmarkIcon,
  DeleteIcon,
  EditIcon,
  FollowIcon,
  ReportIcon,
} from '../../ui/icons';
import { Button } from '../../ui/primitives/button/Button';
import {
  actionsClass,
  iconActionButtonClass,
} from '../../styles/lounge/LoungePostActions';

type Props = {
  bookmarkPending: boolean;
  deletePending: boolean;
  post: LoungePost;
  subscriptionPending: boolean;
  onDelete: (loungePostId: number) => void;
  onReport: (post: LoungePost) => void;
  onStartEditing: (post: LoungePost) => void;
  onToggleBookmark: (
    bookmarkableType: 'LoungePost',
    bookmarkableId: number,
    bookmarked: boolean,
  ) => void;
  onToggleSubscription: (post: LoungePost) => void;
};

const REMOVE_BOOKMARK_LABEL = 'Remove bookmark';
const SAVE_LOUNGE_POST_LABEL = 'Save lounge post';
const SAVED_TITLE = 'Saved';
const SAVE_TITLE = 'Save';
const UNFOLLOW_POST_LABEL = 'Unfollow post';
const FOLLOW_POST_LABEL = 'Follow post';
const FOLLOWING_TITLE = 'Following';
const FOLLOW_TITLE = 'Follow';
const EDIT_LOUNGE_POST_LABEL = 'Edit lounge post';
const REPORT_LOUNGE_POST_LABEL = 'Report lounge post';
const DELETE_LOUNGE_POST_LABEL = 'Delete lounge post';
const EDIT_TITLE = 'Edit';
const REPORT_TITLE = 'Report';
const DELETE_TITLE = 'Delete';

export function LoungePostActions({
  bookmarkPending,
  deletePending,
  post,
  subscriptionPending,
  onDelete,
  onReport,
  onStartEditing,
  onToggleBookmark,
  onToggleSubscription,
}: Props) {
  const hasActions =
    post.can_bookmark ||
    post.can_subscribe ||
    post.can_report ||
    post.can_edit ||
    post.can_delete;
  const bookmarkAriaLabel = post.bookmarked
    ? REMOVE_BOOKMARK_LABEL
    : SAVE_LOUNGE_POST_LABEL;
  const bookmarkTitle = post.bookmarked ? SAVED_TITLE : SAVE_TITLE;
  const subscriptionAriaLabel = post.subscribed
    ? UNFOLLOW_POST_LABEL
    : FOLLOW_POST_LABEL;
  const subscriptionTitle = post.subscribed ? FOLLOWING_TITLE : FOLLOW_TITLE;

  function toggleCurrentBookmark() {
    onToggleBookmark('LoungePost', post.id, post.bookmarked);
  }

  function toggleCurrentSubscription() {
    onToggleSubscription(post);
  }

  function startEditingCurrentPost() {
    onStartEditing(post);
  }

  function reportCurrentPost() {
    onReport(post);
  }

  function deleteCurrentPost() {
    onDelete(post.id);
  }

  if (!hasActions) {
    return <div aria-hidden="true" className={actionsClass} />;
  }

  return (
    <div className={actionsClass}>
      {post.can_bookmark && (
        <Button
          variant="secondary"
          size="sm"
          className={iconActionButtonClass}
          aria-label={bookmarkAriaLabel}
          title={bookmarkTitle}
          onClick={toggleCurrentBookmark}
          disabled={bookmarkPending}
        >
          <BookmarkIcon filled={post.bookmarked} />
        </Button>
      )}

      {post.can_subscribe && (
        <Button
          variant="secondary"
          size="sm"
          className={iconActionButtonClass}
          aria-label={subscriptionAriaLabel}
          title={subscriptionTitle}
          onClick={toggleCurrentSubscription}
          disabled={subscriptionPending}
        >
          <FollowIcon />
        </Button>
      )}

      {post.can_edit && (
        <Button
          variant="secondary"
          size="sm"
          className={iconActionButtonClass}
          aria-label={EDIT_LOUNGE_POST_LABEL}
          title={EDIT_TITLE}
          onClick={startEditingCurrentPost}
        >
          <EditIcon />
        </Button>
      )}

      {post.can_report && (
        <Button
          variant="secondary"
          size="sm"
          className={iconActionButtonClass}
          aria-label={REPORT_LOUNGE_POST_LABEL}
          title={REPORT_TITLE}
          onClick={reportCurrentPost}
        >
          <ReportIcon />
        </Button>
      )}

      {post.can_delete && (
        <Button
          variant="secondary"
          size="sm"
          className={iconActionButtonClass}
          aria-label={DELETE_LOUNGE_POST_LABEL}
          title={DELETE_TITLE}
          onClick={deleteCurrentPost}
          disabled={deletePending}
        >
          <DeleteIcon />
        </Button>
      )}
    </div>
  );
}

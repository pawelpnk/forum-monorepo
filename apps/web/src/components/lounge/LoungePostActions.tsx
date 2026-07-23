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
    ? 'Remove bookmark'
    : 'Save lounge post';
  const bookmarkTitle = post.bookmarked ? 'Saved' : 'Save';
  const subscriptionAriaLabel = post.subscribed
    ? 'Unfollow post'
    : 'Follow post';
  const subscriptionTitle = post.subscribed ? 'Following' : 'Follow';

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
          onClick={() =>
            onToggleBookmark('LoungePost', post.id, post.bookmarked)
          }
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
          onClick={() => onToggleSubscription(post)}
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
          aria-label="Edit lounge post"
          title="Edit"
          onClick={() => onStartEditing(post)}
        >
          <EditIcon />
        </Button>
      )}

      {post.can_report && (
        <Button
          variant="secondary"
          size="sm"
          className={iconActionButtonClass}
          aria-label="Report lounge post"
          title="Report"
          onClick={() => onReport(post)}
        >
          <ReportIcon />
        </Button>
      )}

      {post.can_delete && (
        <Button
          variant="secondary"
          size="sm"
          className={iconActionButtonClass}
          aria-label="Delete lounge post"
          title="Delete"
          onClick={() => onDelete(post.id)}
          disabled={deletePending}
        >
          <DeleteIcon />
        </Button>
      )}
    </div>
  );
}

import type { LoungePost } from '@forum/shared';
import {
  BellIcon,
  BookmarkIcon,
  DeleteIcon,
  EditIcon,
  ReportIcon,
} from '../../ui/icons';
import { Button } from '../../ui/primitives/button/Button';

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

const actionsClass = 'flex flex-wrap items-center gap-2';

const iconActionButtonClass = 'h-9 w-9 shrink-0 !p-0';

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
  if (
    !post.can_bookmark &&
    !post.can_subscribe &&
    !post.can_report &&
    !post.can_edit &&
    !post.can_delete
  ) {
    return <div aria-hidden="true" className={actionsClass} />;
  }

  return (
    <div className={actionsClass}>
      {post.can_bookmark && (
        <Button
          variant="secondary"
          size="sm"
          className={iconActionButtonClass}
          aria-label={post.bookmarked ? 'Remove bookmark' : 'Save lounge post'}
          title={post.bookmarked ? 'Saved' : 'Save'}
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
          aria-label={
            post.subscribed ? 'Unfollow lounge post' : 'Follow lounge post'
          }
          title={post.subscribed ? 'Following' : 'Follow'}
          onClick={() => onToggleSubscription(post)}
          disabled={subscriptionPending}
        >
          <BellIcon />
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

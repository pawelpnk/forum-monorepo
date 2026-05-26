import type { LoungePost } from '@forum/shared';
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

const actionsClass = 'mt-4 flex items-center gap-2';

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
    return null;
  }

  return (
    <div className={actionsClass}>
      {post.can_bookmark && (
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            onToggleBookmark('LoungePost', post.id, post.bookmarked)
          }
          disabled={bookmarkPending}
        >
          {post.bookmarked ? 'Saved' : 'Save'}
        </Button>
      )}

      {post.can_subscribe && (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onToggleSubscription(post)}
          disabled={subscriptionPending}
        >
          {post.subscribed ? 'Following' : 'Follow'}
        </Button>
      )}

      {post.can_edit && (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onStartEditing(post)}
        >
          Edit
        </Button>
      )}

      {post.can_report && (
        <Button variant="secondary" size="sm" onClick={() => onReport(post)}>
          Report
        </Button>
      )}

      {post.can_delete && (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onDelete(post.id)}
          disabled={deletePending}
        >
          {deletePending ? 'Deleting...' : 'Delete'}
        </Button>
      )}
    </div>
  );
}

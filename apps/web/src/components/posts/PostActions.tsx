import type { Post } from '@forum/shared';
import { BookmarkIcon, DeleteIcon, EditIcon, ReportIcon } from '../../ui/icons';
import { Button } from '../../ui/primitives/button/Button';
import {
  moderationActionsClass,
  iconActionButtonClass,
} from '../../styles/posts/PostCard';

type Props = {
  bookmarkDisabled: boolean;
  deleteDisabled: boolean;
  post: Post;
  onDelete: () => void;
  onReport: () => void;
  onStartEditing: () => void;
  onToggleBookmark: () => void;
};

export function PostActions({
  bookmarkDisabled,
  deleteDisabled,
  post,
  onDelete,
  onReport,
  onStartEditing,
  onToggleBookmark,
}: Props) {
  const hasActions =
    post.can_bookmark || post.can_edit || post.can_report || post.can_delete;
  const bookmarkAriaLabel = post.bookmarked ? 'Remove bookmark' : 'Save post';
  const bookmarkTitle = post.bookmarked ? 'Saved' : 'Save';

  if (!hasActions) {
    return <div aria-hidden="true" className={moderationActionsClass} />;
  }

  return (
    <div className={moderationActionsClass}>
      {post.can_bookmark && (
        <Button
          variant="secondary"
          size="sm"
          className={iconActionButtonClass}
          aria-label={bookmarkAriaLabel}
          title={bookmarkTitle}
          onClick={onToggleBookmark}
          disabled={bookmarkDisabled}
        >
          <BookmarkIcon filled={post.bookmarked} />
        </Button>
      )}

      {post.can_edit && (
        <Button
          variant="secondary"
          size="sm"
          className={iconActionButtonClass}
          aria-label="Edit post"
          title="Edit"
          onClick={onStartEditing}
        >
          <EditIcon />
        </Button>
      )}

      {post.can_report && (
        <Button
          variant="secondary"
          size="sm"
          className={iconActionButtonClass}
          aria-label="Report post"
          title="Report"
          onClick={onReport}
        >
          <ReportIcon />
        </Button>
      )}

      {post.can_delete && (
        <Button
          variant="secondary"
          size="sm"
          className={iconActionButtonClass}
          aria-label="Delete post"
          title="Delete"
          onClick={onDelete}
          disabled={deleteDisabled}
        >
          <DeleteIcon />
        </Button>
      )}
    </div>
  );
}

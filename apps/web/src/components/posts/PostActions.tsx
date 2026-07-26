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

const REMOVE_BOOKMARK_LABEL = 'Remove bookmark';
const SAVE_POST_LABEL = 'Save post';
const SAVED_TITLE = 'Saved';
const SAVE_TITLE = 'Save';
const EDIT_POST_LABEL = 'Edit post';
const REPORT_POST_LABEL = 'Report post';
const DELETE_POST_LABEL = 'Delete post';
const EDIT_TITLE = 'Edit';
const REPORT_TITLE = 'Report';
const DELETE_TITLE = 'Delete';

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
  const bookmarkAriaLabel = post.bookmarked
    ? REMOVE_BOOKMARK_LABEL
    : SAVE_POST_LABEL;
  const bookmarkTitle = post.bookmarked ? SAVED_TITLE : SAVE_TITLE;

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
          aria-label={EDIT_POST_LABEL}
          title={EDIT_TITLE}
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
          aria-label={REPORT_POST_LABEL}
          title={REPORT_TITLE}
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
          aria-label={DELETE_POST_LABEL}
          title={DELETE_TITLE}
          onClick={onDelete}
          disabled={deleteDisabled}
        >
          <DeleteIcon />
        </Button>
      )}
    </div>
  );
}

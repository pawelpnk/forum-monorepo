import { useState, type ChangeEvent } from 'react';
import { Link } from '@tanstack/react-router';
import type { Post } from '@forum/shared';
import { useCreateBookmark } from '../../hooks/queries/bookmarks/useCreateBookmark';
import { useDeleteBookmark } from '../../hooks/queries/bookmarks/useDeleteBookmark';
import { useDeletePost } from '../../hooks/queries/posts/useDeletePost';
import { useUpdatePost } from '../../hooks/queries/posts/useUpdatePost';
import { useEmojiTextarea } from '../../hooks/ui/emoji/useEmojiTextarea';
import { joinClasses } from '../../helpers/joinClasses';
import { formatPostTimestamp } from '../../utils/posts/formatPostTimestamp';
import { EmojiPickerButton } from '../../ui/emoji/EmojiPickerButton';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';
import { Textarea } from '../../ui/primitives/textarea/Textarea';
import { Avatar } from '../../ui/media/Avatar';
import { ImageGrid } from '../../ui/media/ImageGrid';
import { ReportContentModal } from '../reports/ReportContentModal';
import { PollView } from '../polls/PollView';
import { BodyWithMentions } from './BodyWithMentions';
import { PostActions } from './PostActions';
import { PostReactionControls } from './PostReactionControls';
import {
  postCardClass,
  postHeaderClass,
  authorMetaClass,
  authorTextClass,
  authorRowClass,
  authorLinkClass,
  authorStatusClass,
  presenceDotClass,
  onlinePresenceDotClass,
  offlinePresenceDotClass,
  adminBadgeClass,
  metaRowClass,
  timestampClass,
  postNumberClass,
  contentClass,
  dividerClass,
  actionBarClass,
  editFormClass,
  editFooterClass,
  editToolsClass,
  highlightedPostClass,
} from '../../styles/posts/PostCard';

type Props = {
  displayNumber: number;
  isHighlighted: boolean;
  post: Post;
  topicId: number;
};

const ONLINE_LABEL = 'Online';
const OFFLINE_LABEL = 'Offline';
const SAVING_POST_LABEL = 'Saving...';
const SAVE_POST_LABEL = 'Save';
const CANCEL_LABEL = 'Cancel';
const DELETE_POST_CONFIRM_MESSAGE = 'Delete this post?';
const ADMIN_BADGE_LABEL = 'Admin';

export function PostCard({
  displayNumber,
  isHighlighted,
  post,
  topicId,
}: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [draftBody, setDraftBody] = useState(post.body);
  const updatePost = useUpdatePost(topicId);
  const deletePost = useDeletePost(topicId);
  const createBookmark = useCreateBookmark();
  const deleteBookmark = useDeleteBookmark();
  const { textareaRef, insertEmoji } = useEmojiTextarea({
    value: draftBody,
    onChange: setDraftBody,
  });

  const actionError =
    updatePost.error ??
    deletePost.error ??
    createBookmark.error ??
    deleteBookmark.error;
  const postElementId = `post-${post.id}`;
  const postCardClassName = joinClasses(
    postCardClass,
    isHighlighted ? highlightedPostClass : '',
  );
  const authorParams = { username: post.author.username };
  const isAuthorAdmin = post.author.role === 'admin';
  const authorStatus = post.author.online ? ONLINE_LABEL : OFFLINE_LABEL;
  const authorPresenceClassName = joinClasses(
    presenceDotClass,
    post.author.online ? onlinePresenceDotClass : offlinePresenceDotClass,
  );
  const formattedTimestamp = formatPostTimestamp(post.created_at);
  const postImages = post.images ?? [];
  const isUpdatingPost = updatePost.isPending;
  const trimmedDraftBody = draftBody.trim();
  const savePostDisabled = isUpdatingPost || trimmedDraftBody.length === 0;
  const savePostLabel = isUpdatingPost ? SAVING_POST_LABEL : SAVE_POST_LABEL;
  const editPostAriaLabel = `Edit post ${displayNumber}`;
  const postBookmarkVariables = {
    bookmarkableType: 'Post' as const,
    bookmarkableId: post.id,
  };
  const bookmarkPending = createBookmark.isPending || deleteBookmark.isPending;
  const deletePostDisabled = deletePost.isPending;

  function startEditing() {
    setIsEditing(true);
    setDraftBody(post.body);
  }

  function cancelEditing() {
    setIsEditing(false);
    setDraftBody('');
    updatePost.reset();
  }

  function savePost() {
    updatePost.mutate(
      { postId: post.id, body: draftBody },
      {
        onSuccess: () => {
          setIsEditing(false);
          setDraftBody('');
        },
      },
    );
  }

  function confirmDelete() {
    if (!window.confirm(DELETE_POST_CONFIRM_MESSAGE)) return;

    deletePost.mutate(post.id);
  }

  function togglePostBookmark() {
    if (post.bookmarked) {
      deleteBookmark.mutate(postBookmarkVariables);
    } else {
      createBookmark.mutate(postBookmarkVariables);
    }
  }

  function openReportModal() {
    setReportOpen(true);
  }

  function closeReportModal() {
    setReportOpen(false);
  }

  function changeDraftBody(event: ChangeEvent<HTMLTextAreaElement>) {
    setDraftBody(event.target.value);
  }

  return (
    <li>
      <Card id={postElementId} className={postCardClassName}>
        {isEditing ? (
          <div className={editFormClass}>
            <Textarea
              ref={textareaRef}
              aria-label={editPostAriaLabel}
              value={draftBody}
              onChange={changeDraftBody}
              disabled={isUpdatingPost}
            />

            <div className={editToolsClass}>
              <EmojiPickerButton
                disabled={isUpdatingPost}
                onEmojiSelect={insertEmoji}
              />
            </div>

            <div className={editFooterClass}>
              <Button
                variant="secondary"
                size="sm"
                onClick={cancelEditing}
                disabled={isUpdatingPost}
              >
                {CANCEL_LABEL}
              </Button>
              <Button size="sm" onClick={savePost} disabled={savePostDisabled}>
                {savePostLabel}
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className={postHeaderClass}>
              <div className={authorMetaClass}>
                <Avatar user={post.author} size="sm" />

                <div className={authorTextClass}>
                  <div className={authorRowClass}>
                    <Link
                      to="/users/$username"
                      params={authorParams}
                      className={authorLinkClass}
                    >
                      {post.author.username}
                    </Link>

                    {isAuthorAdmin && (
                      <span className={adminBadgeClass}>
                        {ADMIN_BADGE_LABEL}
                      </span>
                    )}
                  </div>

                  <div className={authorStatusClass}>
                    <span
                      aria-hidden="true"
                      className={authorPresenceClassName}
                    />
                    <span aria-label={authorStatus}>{authorStatus}</span>
                  </div>
                </div>
              </div>

              <div className={metaRowClass}>
                <time
                  className={timestampClass}
                  dateTime={post.created_at}
                  title={formattedTimestamp}
                >
                  {formattedTimestamp}
                </time>
                <span className={postNumberClass}>{displayNumber}</span>
              </div>
            </div>

            <div className={contentClass}>
              <BodyWithMentions
                body={post.body}
                mentionedUsers={post.mentioned_users}
              />
              <ImageGrid images={postImages} />
              {post.poll && <PollView poll={post.poll} topicId={topicId} />}
            </div>

            <div className={dividerClass} />

            <div className={actionBarClass}>
              <PostActions
                bookmarkDisabled={bookmarkPending}
                deleteDisabled={deletePostDisabled}
                post={post}
                onDelete={confirmDelete}
                onReport={openReportModal}
                onStartEditing={startEditing}
                onToggleBookmark={togglePostBookmark}
              />

              <PostReactionControls topicId={topicId} post={post} />
            </div>
          </>
        )}

        {actionError && <ErrorState error={actionError} />}

        {reportOpen && (
          <ReportContentModal
            reportableType="Post"
            reportableId={post.id}
            onClose={closeReportModal}
          />
        )}
      </Card>
    </li>
  );
}

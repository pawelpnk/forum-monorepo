import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import type { Post } from '@forum/shared';
import { useCreateBookmark } from '../../hooks/queries/bookmarks/useCreateBookmark';
import { useDeleteBookmark } from '../../hooks/queries/bookmarks/useDeleteBookmark';
import { useDeletePost } from '../../hooks/queries/posts/useDeletePost';
import { useUpdatePost } from '../../hooks/queries/posts/useUpdatePost';
import { useEmojiTextarea } from '../../hooks/ui/emoji/useEmojiTextarea';
import { joinClasses } from '../../helpers/joinClasses';
import { EmojiPickerButton } from '../../ui/emoji/EmojiPickerButton';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { BookmarkIcon, DeleteIcon, EditIcon, ReportIcon } from '../../ui/icons';
import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';
import { Textarea } from '../../ui/primitives/textarea/Textarea';
import { Avatar } from '../../ui/media/Avatar';
import { ImageGrid } from '../../ui/media/ImageGrid';
import { ReportContentModal } from '../reports/ReportContentModal';
import { PollView } from '../polls/PollView';
import { PostBodyWithMentions } from './PostBodyWithMentions';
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
  moderationActionsClass,
  iconActionButtonClass,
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

const postTimestampFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function formatPostTimestamp(value: string) {
  return postTimestampFormatter.format(new Date(value));
}

export function PostCard({
  displayNumber,
  isHighlighted,
  post,
  topicId,
}: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [draftBody, setDraftBody] = useState(post.body);
  const authorStatus = post.author.online ? 'Online' : 'Offline';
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
    if (!window.confirm('Delete this post?')) return;

    deletePost.mutate(post.id);
  }

  function togglePostBookmark() {
    const variables = {
      bookmarkableType: 'Post' as const,
      bookmarkableId: post.id,
    };

    if (post.bookmarked) {
      deleteBookmark.mutate(variables);
    } else {
      createBookmark.mutate(variables);
    }
  }

  return (
    <li>
      <Card
        id={`post-${post.id}`}
        className={joinClasses(
          postCardClass,
          isHighlighted ? highlightedPostClass : '',
        )}
      >
        {isEditing ? (
          <div className={editFormClass}>
            <Textarea
              ref={textareaRef}
              aria-label={`Edit post ${displayNumber}`}
              value={draftBody}
              onChange={(event) => setDraftBody(event.target.value)}
              disabled={updatePost.isPending}
            />

            <div className={editToolsClass}>
              <EmojiPickerButton
                disabled={updatePost.isPending}
                onEmojiSelect={insertEmoji}
              />
            </div>

            <div className={editFooterClass}>
              <Button
                variant="secondary"
                size="sm"
                onClick={cancelEditing}
                disabled={updatePost.isPending}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={savePost}
                disabled={updatePost.isPending || draftBody.trim().length === 0}
              >
                {updatePost.isPending ? 'Saving...' : 'Save'}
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
                      params={{ username: post.author.username }}
                      className={authorLinkClass}
                    >
                      {post.author.username}
                    </Link>

                    {post.author.role === 'admin' && (
                      <span className={adminBadgeClass}>Admin</span>
                    )}
                  </div>

                  <div className={authorStatusClass}>
                    <span
                      aria-hidden="true"
                      className={joinClasses(
                        presenceDotClass,
                        post.author.online
                          ? onlinePresenceDotClass
                          : offlinePresenceDotClass,
                      )}
                    />
                    <span aria-label={authorStatus}>{authorStatus}</span>
                  </div>
                </div>
              </div>

              <div className={metaRowClass}>
                <time
                  className={timestampClass}
                  dateTime={post.created_at}
                  title={formatPostTimestamp(post.created_at)}
                >
                  {formatPostTimestamp(post.created_at)}
                </time>
                <span className={postNumberClass}>{displayNumber}</span>
              </div>
            </div>

            <div className={contentClass}>
              <PostBodyWithMentions
                body={post.body}
                mentionedUsers={post.mentioned_users}
              />
              <ImageGrid images={post.images ?? []} />
              {post.poll && <PollView poll={post.poll} topicId={topicId} />}
            </div>

            <div className={dividerClass} />

            <div className={actionBarClass}>
              <div className={moderationActionsClass}>
                {post.can_bookmark && (
                  <Button
                    variant="secondary"
                    size="sm"
                    className={iconActionButtonClass}
                    aria-label={
                      post.bookmarked ? 'Remove bookmark' : 'Save post'
                    }
                    title={post.bookmarked ? 'Saved' : 'Save'}
                    onClick={togglePostBookmark}
                    disabled={
                      createBookmark.isPending || deleteBookmark.isPending
                    }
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
                    onClick={startEditing}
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
                    onClick={() => setReportOpen(true)}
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
                    onClick={confirmDelete}
                    disabled={deletePost.isPending}
                  >
                    <DeleteIcon />
                  </Button>
                )}
              </div>

              <PostReactionControls topicId={topicId} post={post} />
            </div>
          </>
        )}

        {actionError && <ErrorState error={actionError} />}

        {reportOpen && (
          <ReportContentModal
            reportableType="Post"
            reportableId={post.id}
            onClose={() => setReportOpen(false)}
          />
        )}
      </Card>
    </li>
  );
}

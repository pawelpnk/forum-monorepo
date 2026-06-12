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
import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';
import { Textarea } from '../../ui/primitives/textarea/Textarea';
import { Avatar } from '../../ui/media/Avatar';
import { ImageGrid } from '../../ui/media/ImageGrid';
import { UserPresenceDot } from '../../ui/users/UserPresenceDot';
import { ReportContentModal } from '../reports/ReportContentModal';
import { PollView } from '../polls/PollView';
import { PostBodyWithMentions } from './PostBodyWithMentions';
import { PostReactionControls } from './PostReactionControls';

type Props = {
  displayNumber: number;
  isHighlighted: boolean;
  post: Post;
  topicId: number;
};

const postCardClass = 'scroll-mt-40 p-5';

const metaClass = 'mt-3 text-xs text-zinc-500 dark:text-zinc-500';

const postHeaderClass = 'mb-3 flex items-center justify-between gap-3';

const authorMetaClass =
  'flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400';

const authorLinkClass =
  'font-medium text-zinc-900 transition hover:text-black dark:text-zinc-100 dark:hover:text-white';

const adminBadgeClass =
  'rounded-full border border-sky-300 bg-sky-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-sky-900 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-200';

const highlightedPostClass =
  'ring-2 ring-amber-400 bg-amber-50 shadow-lg shadow-amber-500/20 transition-colors duration-1000 dark:ring-amber-300 dark:bg-amber-950/40 dark:shadow-amber-300/10';

const actionsClass = 'mt-4 flex items-center gap-2';

const editFormClass = 'mt-4 space-y-3';

const editFooterClass = 'flex items-center justify-end gap-2';
const editToolsClass = 'flex items-center justify-end';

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
                <UserPresenceDot online={post.author.online ?? false} />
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
            </div>

            <PostBodyWithMentions
              body={post.body}
              mentionedUsers={post.mentioned_users}
            />
            <ImageGrid images={post.images ?? []} />
            {post.poll && <PollView poll={post.poll} topicId={topicId} />}

            <div className={metaClass}>Post #{displayNumber}</div>

            <PostReactionControls topicId={topicId} post={post} />
          </>
        )}

        {(post.can_bookmark ||
          post.can_report ||
          post.can_edit ||
          post.can_delete) &&
          !isEditing && (
            <div className={actionsClass}>
              {post.can_bookmark && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={togglePostBookmark}
                  disabled={
                    createBookmark.isPending || deleteBookmark.isPending
                  }
                >
                  {post.bookmarked ? 'Saved' : 'Save'}
                </Button>
              )}

              {post.can_edit && (
                <Button variant="secondary" size="sm" onClick={startEditing}>
                  Edit
                </Button>
              )}

              {post.can_report && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setReportOpen(true)}
                >
                  Report
                </Button>
              )}

              {post.can_delete && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={confirmDelete}
                  disabled={deletePost.isPending}
                >
                  {deletePost.isPending ? 'Deleting...' : 'Delete'}
                </Button>
              )}
            </div>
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

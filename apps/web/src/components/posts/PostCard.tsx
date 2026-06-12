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

const postCardClass = 'scroll-mt-40 p-5 sm:p-6';

const postHeaderClass =
  'mb-5 flex items-start justify-between gap-4 sm:items-center';

const authorMetaClass = 'flex min-w-0 items-center gap-3';

const authorTextClass = 'min-w-0';

const authorRowClass = 'flex items-center gap-2';

const authorLinkClass =
  'truncate font-medium text-zinc-900 transition hover:text-black dark:text-zinc-100 dark:hover:text-white';

const authorStatusClass =
  'mt-0.5 flex items-center gap-1 text-[11px] leading-none text-zinc-500 dark:text-zinc-500';

const presenceDotClass = 'h-1.5 w-1.5 shrink-0 rounded-full';
const onlinePresenceDotClass = 'bg-emerald-500/80';
const offlinePresenceDotClass = 'bg-zinc-400/80 dark:bg-zinc-600/80';

const adminBadgeClass =
  'rounded-full border border-sky-300 bg-sky-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-sky-900 dark:border-sky-700 dark:bg-sky-950/60 dark:text-sky-200';

const metaRowClass =
  'flex shrink-0 flex-wrap items-center justify-end gap-2 text-xs text-zinc-500 dark:text-zinc-500';

const timestampClass = 'whitespace-nowrap font-medium';

const scoreBadgeClass =
  'whitespace-nowrap rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-semibold text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200';

const postNumberClass =
  'whitespace-nowrap rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-medium dark:border-zinc-800 dark:bg-zinc-900';

const contentClass = 'space-y-4';

const dividerClass = 'my-5 border-t border-zinc-200 dark:border-zinc-800';

const actionBarClass = 'flex flex-wrap items-center justify-between gap-3';

const moderationActionsClass = 'flex flex-wrap items-center gap-2';

const iconActionButtonClass = 'h-9 w-9 shrink-0 !p-0';

const editFormClass = 'mt-4 space-y-3';

const editFooterClass = 'flex items-center justify-end gap-2';

const editToolsClass = 'flex items-center justify-end';

const highlightedPostClass =
  'ring-2 ring-amber-400 bg-amber-50 shadow-lg shadow-amber-500/20 transition-colors duration-1000 dark:ring-amber-300 dark:bg-amber-950/40 dark:shadow-amber-300/10';

const postTimestampFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function formatPostTimestamp(value: string) {
  return postTimestampFormatter.format(new Date(value));
}

function BookmarkIcon({ filled = false }: { filled?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" />
    </svg>
  );
}

function ReportIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 21V4" />
      <path d="M4 5h13l-1 5 1 5H4" />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  );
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
                <span
                  aria-label="Post reaction score"
                  className={scoreBadgeClass}
                >
                  Score {post.reaction_score}
                </span>
                <span className={postNumberClass}>Post #{displayNumber}</span>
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

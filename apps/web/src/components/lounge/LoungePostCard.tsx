import { useState } from 'react';
import type { LoungePost, ReactionKind } from '@forum/shared';
import { Card } from '../../ui/primitives/card/Card';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { joinClasses } from '../../helpers/joinClasses';
import { useUpdateLoungePost } from '../../hooks/queries/lounge/useUpdateLoungePost';
import { useDeleteLoungePost } from '../../hooks/queries/lounge/useDeleteLoungePost';
import { useToggleLoungePostReaction } from '../../hooks/queries/lounge/useToggleLoungePostReaction';
import { useCreateBookmark } from '../../hooks/queries/bookmarks/useCreateBookmark';
import { useDeleteBookmark } from '../../hooks/queries/bookmarks/useDeleteBookmark';
import { useCreateSubscription } from '../../hooks/queries/subscriptions/useCreateSubscription';
import { useDeleteSubscription } from '../../hooks/queries/subscriptions/useDeleteSubscription';
import { LoungeEditForm } from './LoungeEditForm';
import { LoungeAuthor } from './LoungeAuthor';
import { LoungePostActions } from './LoungePostActions';
import { LoungePostContent } from './LoungePostContent';
import { LoungePostReactionDetailsModal } from './LoungePostReactionDetailsModal';
import { LoungePostRepliesSection } from './LoungePostRepliesSection';
import { LoungeReactionControls } from './LoungeReactionControls';
import { ReportContentModal } from '../reports/ReportContentModal';

type Props = {
  post: LoungePost;
  isAuthenticated: boolean;
  isHighlighted: boolean;
  targetElementId: string | null;
  targetLoungePostId: number | null;
  onTargetHandled: () => void;
};

const postCardClass = 'scroll-mt-40 p-5 sm:p-6';

const postHeaderClass =
  'mb-5 flex items-start justify-between gap-4 sm:items-center';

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

const highlightedClass =
  'ring-2 ring-amber-400 bg-amber-50 shadow-lg shadow-amber-500/20 transition-colors duration-1000 dark:ring-amber-300 dark:bg-amber-950/40 dark:shadow-amber-300/10';

type PostBookmarkableType = 'LoungePost';

const loungePostTimestampFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function formatLoungePostTimestamp(value: string) {
  return loungePostTimestampFormatter.format(new Date(value));
}

export function LoungePostCard({
  post,
  isAuthenticated,
  isHighlighted,
  targetElementId,
  targetLoungePostId,
  onTargetHandled,
}: Props) {
  const [isEditingPost, setIsEditingPost] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [draftBody, setDraftBody] = useState('');

  const updatePost = useUpdateLoungePost();
  const deletePost = useDeleteLoungePost();
  const togglePostReaction = useToggleLoungePostReaction();
  const createBookmark = useCreateBookmark();
  const deleteBookmark = useDeleteBookmark();
  const createSubscription = useCreateSubscription();
  const deleteSubscription = useDeleteSubscription();

  const bookmarkPending = createBookmark.isPending || deleteBookmark.isPending;
  const subscriptionPending =
    createSubscription.isPending || deleteSubscription.isPending;
  const postActionError =
    updatePost.error ??
    deletePost.error ??
    createBookmark.error ??
    deleteBookmark.error ??
    createSubscription.error ??
    deleteSubscription.error;

  function startEditingPost() {
    setIsEditingPost(true);
    setDraftBody(post.body);
    updatePost.reset();
  }

  function cancelEditingPost() {
    setIsEditingPost(false);
    setDraftBody('');
    updatePost.reset();
  }

  function savePost() {
    updatePost.mutate(
      { loungePostId: post.id, body: draftBody },
      {
        onSuccess: () => {
          setIsEditingPost(false);
          setDraftBody('');
        },
      },
    );
  }

  function confirmDeletePost() {
    if (!window.confirm('Delete this lounge post?')) return;

    deletePost.mutate(post.id);
  }

  function reportPost() {
    setReportOpen(true);
  }

  function toggleBookmark(
    _bookmarkableType: PostBookmarkableType,
    bookmarkableId: number,
    bookmarked: boolean,
  ) {
    const variables = {
      bookmarkableType: 'LoungePost' as const,
      bookmarkableId,
    };

    if (bookmarked) {
      deleteBookmark.mutate(variables);
    } else {
      createBookmark.mutate(variables);
    }
  }

  function toggleSubscription(loungePost: LoungePost) {
    const variables = {
      subscribableType: 'LoungePost' as const,
      subscribableId: loungePost.id,
    };

    if (loungePost.subscribed) {
      deleteSubscription.mutate(variables);
    } else {
      createSubscription.mutate(variables);
    }
  }

  function toggleReaction(loungePostId: number, kind: ReactionKind) {
    togglePostReaction.mutate({ loungePostId, kind });
  }

  return (
    <li>
      <Card
        id={`lounge-post-${post.id}`}
        className={joinClasses(
          postCardClass,
          isHighlighted && highlightedClass,
        )}
      >
        {isEditingPost ? (
          <LoungeEditForm
            ariaLabel={`Edit lounge post ${post.id}`}
            body={draftBody}
            isPending={updatePost.isPending}
            onBodyChange={setDraftBody}
            onCancel={cancelEditingPost}
            onSave={savePost}
          />
        ) : (
          <>
            <div className={postHeaderClass}>
              <LoungeAuthor author={post.author} />

              <div className={metaRowClass}>
                <time
                  className={timestampClass}
                  dateTime={post.created_at}
                  title={formatLoungePostTimestamp(post.created_at)}
                >
                  {formatLoungePostTimestamp(post.created_at)}
                </time>
                <span
                  aria-label="Lounge post reaction score"
                  className={scoreBadgeClass}
                >
                  Score {post.reaction_score}
                </span>
                <span className={postNumberClass}>Lounge post #{post.id}</span>
              </div>
            </div>

            <div className={contentClass}>
              <LoungePostContent post={post} />
            </div>

            <div className={dividerClass} />

            <div className={actionBarClass}>
              <LoungePostActions
                bookmarkPending={bookmarkPending}
                deletePending={deletePost.isPending}
                post={post}
                subscriptionPending={subscriptionPending}
                onDelete={confirmDeletePost}
                onReport={reportPost}
                onStartEditing={startEditingPost}
                onToggleBookmark={toggleBookmark}
                onToggleSubscription={toggleSubscription}
              />

              <LoungeReactionControls
                label="lounge post"
                myReaction={post.my_reaction}
                canReact={post.can_react}
                isPending={togglePostReaction.isPending}
                error={togglePostReaction.error}
                onReact={(kind) => toggleReaction(post.id, kind)}
                renderDetailsModal={(modalProps) => (
                  <LoungePostReactionDetailsModal
                    loungePostId={post.id}
                    {...modalProps}
                  />
                )}
              />
            </div>
          </>
        )}

        {postActionError && <ErrorState error={postActionError} />}

        {reportOpen && (
          <ReportContentModal
            reportableType="LoungePost"
            reportableId={post.id}
            onClose={() => setReportOpen(false)}
          />
        )}

        <LoungePostRepliesSection
          isAuthenticated={isAuthenticated}
          loungePostId={post.id}
          repliesCount={post.replies_count}
          subscribed={post.subscribed}
          targetElementId={targetElementId}
          targetLoungePostId={targetLoungePostId}
          onTargetHandled={onTargetHandled}
        />
      </Card>
    </li>
  );
}

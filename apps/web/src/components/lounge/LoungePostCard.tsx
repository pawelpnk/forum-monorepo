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
import { LoungePostActions } from './LoungePostActions';
import { LoungePostContent } from './LoungePostContent';
import { LoungePostRepliesSection } from './LoungePostRepliesSection';
import { ReportContentModal } from '../reports/ReportContentModal';

type Props = {
  post: LoungePost;
  isAuthenticated: boolean;
  isHighlighted: boolean;
  targetElementId: string | null;
  targetLoungePostId: number | null;
  onTargetHandled: () => void;
};

const postCardClass = 'scroll-mt-40 p-5';

const highlightedClass =
  'ring-2 ring-amber-400 bg-amber-50 shadow-lg shadow-amber-500/20 transition-colors duration-1000 dark:ring-amber-300 dark:bg-amber-950/40 dark:shadow-amber-300/10';

type PostBookmarkableType = 'LoungePost';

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
          <LoungePostContent
            error={togglePostReaction.error}
            isPending={togglePostReaction.isPending}
            post={post}
            onToggleReaction={toggleReaction}
          />
        )}

        {!isEditingPost && (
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

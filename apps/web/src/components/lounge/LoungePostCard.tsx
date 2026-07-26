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
import { formatLoungePostTimestamp } from '../../utils/lounge/formatLoungePostTimestamp';
import { ImageGrid } from '../../ui/media/ImageGrid';
import { LoungeEditForm } from './LoungeEditForm';
import { LoungeAuthor } from './LoungeAuthor';
import { LoungePostActions } from './LoungePostActions';
import { LoungePostRepliesSection } from './LoungePostRepliesSection';
import { LoungeReactionControls } from './LoungeReactionControls';
import { PollView } from '../polls/PollView';
import { BodyWithMentions } from '../posts/BodyWithMentions';
import { ReportContentModal } from '../reports/ReportContentModal';
import {
  postCardClass,
  postHeaderClass,
  metaRowClass,
  timestampClass,
  contentClass,
  dividerClass,
  actionBarClass,
  highlightedClass,
} from '../../styles/lounge/LoungePostCard';

type Props = {
  post: LoungePost;
  isAuthenticated: boolean;
  isHighlighted: boolean;
  targetElementId: string | null;
  targetLoungePostId: number | null;
  defaultRepliesExpanded?: boolean;
  onTargetHandled: () => void;
};

type PostBookmarkableType = 'LoungePost';

const DELETE_LOUNGE_POST_CONFIRM_MESSAGE = 'Delete this lounge post?';
const LOUNGE_POST_REACTION_LABEL = 'lounge post';

export function LoungePostCard({
  post,
  isAuthenticated,
  isHighlighted,
  targetElementId,
  targetLoungePostId,
  defaultRepliesExpanded = false,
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
    if (!window.confirm(DELETE_LOUNGE_POST_CONFIRM_MESSAGE)) return;

    deletePost.mutate(post.id);
  }

  function reportPost() {
    setReportOpen(true);
  }

  function closeReportModal() {
    setReportOpen(false);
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

  function reactToPost(kind: ReactionKind) {
    toggleReaction(post.id, kind);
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
              </div>
            </div>

            <div className={contentClass}>
              <BodyWithMentions
                body={post.body}
                mentionedUsers={post.mentioned_users}
              />
              <ImageGrid images={post.images ?? []} />
              {post.poll && <PollView poll={post.poll} />}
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
                label={LOUNGE_POST_REACTION_LABEL}
                reactionable={post}
                isPending={togglePostReaction.isPending}
                error={togglePostReaction.error}
                onReact={reactToPost}
                detailsTarget={{ type: 'lounge_post', loungePostId: post.id }}
              />
            </div>
          </>
        )}

        {postActionError && <ErrorState error={postActionError} />}

        {reportOpen && (
          <ReportContentModal
            reportableType="LoungePost"
            reportableId={post.id}
            onClose={closeReportModal}
          />
        )}

        <LoungePostRepliesSection
          isAuthenticated={isAuthenticated}
          post={post}
          targetElementId={targetElementId}
          targetLoungePostId={targetLoungePostId}
          defaultExpanded={defaultRepliesExpanded}
          onTargetHandled={onTargetHandled}
        />
      </Card>
    </li>
  );
}

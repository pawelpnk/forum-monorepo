import { useEffect, useState } from 'react';
import type { LoungePost, LoungeReply, ReactionKind } from '@forum/shared';
import { useLoungeReplies } from '../../hooks/queries/lounge/useLoungeReplies';
import { useUpdateLoungeReply } from '../../hooks/queries/lounge/useUpdateLoungeReply';
import { useDeleteLoungeReply } from '../../hooks/queries/lounge/useDeleteLoungeReply';
import { useToggleLoungeReplyReaction } from '../../hooks/queries/lounge/useToggleLoungeReplyReaction';
import { useCreateBookmark } from '../../hooks/queries/bookmarks/useCreateBookmark';
import { useDeleteBookmark } from '../../hooks/queries/bookmarks/useDeleteBookmark';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Button } from '../../ui/primitives/button/Button';
import { ImageGrid } from '../../ui/media/ImageGrid';
import { BodyWithMentions } from '../posts/BodyWithMentions';
import { BookmarkIcon, DeleteIcon, EditIcon, ReportIcon } from '../../ui/icons';
import { joinClasses } from '../../helpers/joinClasses';
import { formatLoungeReplyTimestamp } from '../../utils/lounge/formatLoungeReplyTimestamp';
import { LoungeAuthor } from './LoungeAuthor';
import { LoungeEditForm } from './LoungeEditForm';
import { LoungeReactionControls } from './LoungeReactionControls';
import { ReportContentModal } from '../reports/ReportContentModal';
import {
  subtitleClass,
  noticeClass,
  repliesListClass,
} from '../../styles/lounge/LoungeRepliesList';
import {
  postHeaderClass,
  metaRowClass,
  timestampClass,
  contentClass,
  dividerClass,
  actionBarClass,
  moderationActionsClass,
  iconActionButtonClass,
  replyItemClass,
  highlightedClass,
} from '../../styles/lounge/LoungeReplyItem';

type Props = {
  expanded: boolean;
  post: LoungePost;
  targetElementId: string | null;
  onTargetHandled: () => void;
};

const emptyReplies: LoungeReply[] = [];

export function LoungeRepliesList({
  expanded,
  post,
  targetElementId,
  onTargetHandled,
}: Props) {
  const [editingReplyId, setEditingReplyId] = useState<number | null>(null);
  const [draftBody, setDraftBody] = useState('');
  const [reportingReplyId, setReportingReplyId] = useState<number | null>(null);

  const updateReply = useUpdateLoungeReply();
  const deleteReply = useDeleteLoungeReply();
  const toggleReplyReaction = useToggleLoungeReplyReaction();
  const createBookmark = useCreateBookmark();
  const deleteBookmark = useDeleteBookmark();
  const loungePostId = post.id;
  const { data, isLoading, error } = useLoungeReplies(loungePostId, expanded);
  const replies = data?.replies ?? emptyReplies;
  const bookmarkPending = createBookmark.isPending || deleteBookmark.isPending;
  const deletePending = deleteReply.isPending;
  const reactionPending = toggleReplyReaction.isPending;
  const reactionError = toggleReplyReaction.error;
  const updatePending = updateReply.isPending;
  const replyActionError =
    updateReply.error ??
    deleteReply.error ??
    createBookmark.error ??
    deleteBookmark.error;
  const showReplyActionError = Boolean(replyActionError);
  const hasReplies = replies.length > 0;
  const showLoadingReplies = expanded && isLoading;
  const showRepliesError = expanded && Boolean(error);
  const showEmptyReplies = expanded && !isLoading && !error && !hasReplies;

  function startEditingReply(reply: LoungeReply) {
    setEditingReplyId(reply.id);
    setDraftBody(reply.body);
    updateReply.reset();
  }

  function cancelEditingReply() {
    setEditingReplyId(null);
    setDraftBody('');
    updateReply.reset();
  }

  function saveReply(replyId: number) {
    updateReply.mutate(
      { loungePostId, replyId, body: draftBody },
      {
        onSuccess: () => {
          setEditingReplyId(null);
          setDraftBody('');
        },
      },
    );
  }

  function confirmDeleteReply(replyId: number) {
    if (!window.confirm('Delete this lounge reply?')) return;

    deleteReply.mutate({ loungePostId, replyId });
  }

  function toggleBookmark(bookmarkableId: number, bookmarked: boolean) {
    const variables = {
      bookmarkableType: 'LoungeReply' as const,
      bookmarkableId,
    };

    if (bookmarked) {
      deleteBookmark.mutate(variables);
    } else {
      createBookmark.mutate(variables);
    }
  }

  function toggleReaction(replyId: number, kind: ReactionKind) {
    toggleReplyReaction.mutate({ loungePostId, replyId, kind });
  }

  useEffect(() => {
    const targetIsReply = targetElementId?.startsWith('lounge-reply-') ?? false;
    const targetReplyExists = replies.some(
      (reply) => `lounge-reply-${reply.id}` === targetElementId,
    );
    const shouldScrollToTargetReply =
      expanded && targetElementId && targetIsReply && targetReplyExists;

    if (!shouldScrollToTargetReply) return;

    const element = document.getElementById(targetElementId);

    element?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });

    const timeoutId = window.setTimeout(onTargetHandled, 2500);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [expanded, onTargetHandled, replies, targetElementId]);

  if (!expanded) {
    return replyActionError ? <ErrorState error={replyActionError} /> : null;
  }

  if (showLoadingReplies) {
    return (
      <>
        <p className={subtitleClass}>Loading replies...</p>
        {showReplyActionError && <ErrorState error={replyActionError} />}
      </>
    );
  }

  if (showRepliesError) {
    return (
      <>
        <ErrorState error={error} />
        {showReplyActionError && <ErrorState error={replyActionError} />}
      </>
    );
  }

  if (showEmptyReplies) {
    return (
      <>
        <p className={noticeClass}>No replies yet.</p>
        {showReplyActionError && <ErrorState error={replyActionError} />}
      </>
    );
  }

  return (
    <>
      <ul className={repliesListClass}>
        {replies.map((reply) => {
          const replyId = reply.id;
          const replyElementId = `lounge-reply-${replyId}`;
          const isEditingReply = editingReplyId === replyId;
          const isHighlightedReply = targetElementId === replyElementId;
          const canBookmarkReply = reply.can_bookmark;
          const canEditReply = reply.can_edit;
          const canReportReply = reply.can_report;
          const canDeleteReply = reply.can_delete;
          const isReplyBookmarked = reply.bookmarked;
          const showReplyContent = !isEditingReply;
          const bookmarkAriaLabel = isReplyBookmarked
            ? 'Remove bookmark'
            : 'Save reply';
          const bookmarkTitle = isReplyBookmarked ? 'Saved' : 'Save';
          const editAriaLabel = `Edit lounge reply ${replyId}`;
          const createdAtLabel = formatLoungeReplyTimestamp(reply.created_at);
          const replyImages = reply.images ?? [];
          const replyClasses = joinClasses(
            replyItemClass,
            isHighlightedReply && highlightedClass,
          );
          const reactionDetailsTarget = {
            type: 'lounge_reply' as const,
            loungePostId,
            replyId,
          };
          const showReportModal = reportingReplyId === replyId;

          return (
            <li key={replyId}>
              <div id={replyElementId} className={replyClasses}>
                {isEditingReply && (
                  <LoungeEditForm
                    ariaLabel={editAriaLabel}
                    body={draftBody}
                    isPending={updatePending}
                    onBodyChange={setDraftBody}
                    onCancel={cancelEditingReply}
                    onSave={() => saveReply(replyId)}
                  />
                )}

                {showReplyContent && (
                  <>
                    <div className={postHeaderClass}>
                      <LoungeAuthor author={reply.author} />

                      <div className={metaRowClass}>
                        <time
                          className={timestampClass}
                          dateTime={reply.created_at}
                          title={createdAtLabel}
                        >
                          {createdAtLabel}
                        </time>
                      </div>
                    </div>

                    <div className={contentClass}>
                      <BodyWithMentions
                        body={reply.body}
                        mentionedUsers={reply.mentioned_users}
                      />
                      <ImageGrid images={replyImages} />
                    </div>

                    <div className={dividerClass} />

                    <div className={actionBarClass}>
                      <div className={moderationActionsClass}>
                        {canBookmarkReply && (
                          <Button
                            variant="secondary"
                            size="sm"
                            className={iconActionButtonClass}
                            aria-label={bookmarkAriaLabel}
                            title={bookmarkTitle}
                            onClick={() =>
                              toggleBookmark(replyId, isReplyBookmarked)
                            }
                            disabled={bookmarkPending}
                          >
                            <BookmarkIcon filled={isReplyBookmarked} />
                          </Button>
                        )}

                        {canEditReply && (
                          <Button
                            variant="secondary"
                            size="sm"
                            className={iconActionButtonClass}
                            aria-label="Edit reply"
                            title="Edit"
                            onClick={() => startEditingReply(reply)}
                          >
                            <EditIcon />
                          </Button>
                        )}

                        {canReportReply && (
                          <Button
                            variant="secondary"
                            size="sm"
                            className={iconActionButtonClass}
                            aria-label="Report reply"
                            title="Report"
                            onClick={() => setReportingReplyId(replyId)}
                          >
                            <ReportIcon />
                          </Button>
                        )}

                        {canDeleteReply && (
                          <Button
                            variant="secondary"
                            size="sm"
                            className={iconActionButtonClass}
                            aria-label="Delete reply"
                            title="Delete"
                            onClick={() => confirmDeleteReply(replyId)}
                            disabled={deletePending}
                          >
                            <DeleteIcon />
                          </Button>
                        )}
                      </div>

                      <LoungeReactionControls
                        label="lounge reply"
                        reactionable={reply}
                        isPending={reactionPending}
                        error={reactionError}
                        onReact={(kind) => toggleReaction(replyId, kind)}
                        detailsTarget={reactionDetailsTarget}
                      />
                    </div>
                  </>
                )}

                {showReportModal && (
                  <ReportContentModal
                    reportableType="LoungeReply"
                    reportableId={replyId}
                    onClose={() => setReportingReplyId(null)}
                  />
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {showReplyActionError && <ErrorState error={replyActionError} />}
    </>
  );
}

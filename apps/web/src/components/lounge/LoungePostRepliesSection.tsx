import { useState } from 'react';
import type { LoungeReply, ReactionKind } from '@forum/shared';
import { Button } from '../../ui/primitives/button/Button';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { useCreateLoungeReply } from '../../hooks/queries/lounge/useCreateLoungeReply';
import { useUpdateLoungeReply } from '../../hooks/queries/lounge/useUpdateLoungeReply';
import { useDeleteLoungeReply } from '../../hooks/queries/lounge/useDeleteLoungeReply';
import { useToggleLoungeReplyReaction } from '../../hooks/queries/lounge/useToggleLoungeReplyReaction';
import { useCreateBookmark } from '../../hooks/queries/bookmarks/useCreateBookmark';
import { useDeleteBookmark } from '../../hooks/queries/bookmarks/useDeleteBookmark';
import { useLoungeSubscriptionSeen } from '../../hooks/ui/lounge/useLoungeSubscriptionSeen';
import { LoungeRepliesList } from './LoungeRepliesList';
import { LoungeReplyForm } from './LoungeReplyForm';

type Props = {
  isAuthenticated: boolean;
  loungePostId: number;
  repliesCount: number;
  subscribed: boolean;
  targetElementId: string | null;
  targetLoungePostId: number | null;
  defaultExpanded?: boolean;
  onTargetHandled: () => void;
};

const repliesClass =
  'mt-6 space-y-4 border-t border-zinc-200 pt-5 dark:border-zinc-800';

const repliesTitleClass =
  'text-sm font-semibold text-zinc-950 dark:text-zinc-50';

const repliesHeaderClass = 'flex flex-wrap items-center justify-between gap-3';

const repliesHeaderActionsClass = 'flex flex-wrap items-center gap-2';

const noticeClass =
  'mt-4 rounded-xl border border-dashed border-zinc-200 p-4 text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400';

type ReplyBookmarkableType = 'LoungeReply';

function repliesToggleLabel(repliesCount: number, expanded: boolean) {
  if (expanded) return 'Hide replies';

  return `Show ${repliesCount} ${repliesCount === 1 ? 'reply' : 'replies'}`;
}

export function LoungePostRepliesSection({
  isAuthenticated,
  loungePostId,
  repliesCount,
  subscribed,
  targetElementId,
  targetLoungePostId,
  defaultExpanded = false,
  onTargetHandled,
}: Props) {
  const [repliesExpanded, setRepliesExpanded] = useState(defaultExpanded);
  const [isReplying, setIsReplying] = useState(false);
  const [replyDraft, setReplyDraft] = useState('');
  const [replyImages, setReplyImages] = useState<File[]>([]);
  const [editingReplyId, setEditingReplyId] = useState<number | null>(null);
  const [draftBody, setDraftBody] = useState('');

  const createReply = useCreateLoungeReply();
  const updateReply = useUpdateLoungeReply();
  const deleteReply = useDeleteLoungeReply();
  const toggleReplyReaction = useToggleLoungeReplyReaction();
  const createBookmark = useCreateBookmark();
  const deleteBookmark = useDeleteBookmark();
  const shouldExpandReplies = Boolean(
    targetElementId?.startsWith('lounge-reply-') &&
    targetLoungePostId === loungePostId,
  );
  const areRepliesExpanded = repliesExpanded || shouldExpandReplies;

  const bookmarkPending = createBookmark.isPending || deleteBookmark.isPending;
  const replyActionError =
    updateReply.error ??
    deleteReply.error ??
    createBookmark.error ??
    deleteBookmark.error;

  useLoungeSubscriptionSeen({
    isAuthenticated,
    loungePostId,
    repliesExpanded: areRepliesExpanded,
    subscribed,
  });

  function startReplying() {
    setIsReplying(true);
    createReply.reset();
  }

  function cancelReply() {
    setIsReplying(false);
    setReplyDraft('');
    setReplyImages([]);
    createReply.reset();
  }

  function submitReply() {
    const variables =
      replyImages.length > 0
        ? { loungePostId, body: replyDraft, images: replyImages }
        : { loungePostId, body: replyDraft };

    createReply.mutate(variables, {
      onSuccess: () => {
        setReplyDraft('');
        setReplyImages([]);
        setIsReplying(false);
        setRepliesExpanded(true);
      },
    });
  }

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

  function saveReply(_loungePostId: number, replyId: number) {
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

  function confirmDeleteReply(_loungePostId: number, replyId: number) {
    if (!window.confirm('Delete this lounge reply?')) return;

    deleteReply.mutate({ loungePostId, replyId });
  }

  function toggleBookmark(
    _bookmarkableType: ReplyBookmarkableType,
    bookmarkableId: number,
    bookmarked: boolean,
  ) {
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

  function toggleReaction(
    _loungePostId: number,
    replyId: number,
    kind: ReactionKind,
  ) {
    toggleReplyReaction.mutate({ loungePostId, replyId, kind });
  }

  return (
    <div className={repliesClass}>
      <div className={repliesHeaderClass}>
        <h2 className={repliesTitleClass}>Replies ({repliesCount})</h2>

        <div className={repliesHeaderActionsClass}>
          {(repliesCount > 0 || areRepliesExpanded) && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setRepliesExpanded((current) => !current)}
            >
              {repliesToggleLabel(repliesCount, areRepliesExpanded)}
            </Button>
          )}

          {isAuthenticated && !isReplying && (
            <Button variant="secondary" size="sm" onClick={startReplying}>
              Reply
            </Button>
          )}
        </div>
      </div>

      <LoungeRepliesList
        bookmarkPending={bookmarkPending}
        deletePending={deleteReply.isPending}
        draftBody={draftBody}
        editingReplyId={editingReplyId}
        expanded={areRepliesExpanded}
        loungePostId={loungePostId}
        reactionError={toggleReplyReaction.error}
        reactionPending={toggleReplyReaction.isPending}
        targetElementId={targetElementId}
        updatePending={updateReply.isPending}
        onCancelEditing={cancelEditingReply}
        onDeleteReply={confirmDeleteReply}
        onDraftBodyChange={setDraftBody}
        onSaveReply={saveReply}
        onStartEditingReply={startEditingReply}
        onTargetHandled={onTargetHandled}
        onToggleBookmark={toggleBookmark}
        onToggleReplyReaction={toggleReaction}
      />

      {replyActionError && <ErrorState error={replyActionError} />}

      {isAuthenticated && isReplying && (
        <LoungeReplyForm
          body={replyDraft}
          error={createReply.error}
          images={replyImages}
          isPending={createReply.isPending}
          loungePostId={loungePostId}
          onBodyChange={setReplyDraft}
          onCancel={cancelReply}
          onImagesChange={setReplyImages}
          onSubmit={submitReply}
        />
      )}

      {!isAuthenticated && <div className={noticeClass}>Sign in to reply.</div>}
    </div>
  );
}

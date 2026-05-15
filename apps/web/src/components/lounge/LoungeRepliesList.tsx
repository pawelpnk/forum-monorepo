import { useEffect } from 'react';
import type { ApiError, LoungeReply, ReactionKind } from '@forum/shared';
import { useLoungeReplies } from '../../hooks/queries/lounge/useLoungeReplies';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { LoungeReplyItem } from './LoungeReplyItem';

type Props = {
  bookmarkPending: boolean;
  deletePending: boolean;
  draftBody: string;
  editingReplyId: number | null;
  expanded: boolean;
  loungePostId: number;
  reactionError: ApiError | null;
  reactionPending: boolean;
  targetElementId: string | null;
  updatePending: boolean;
  onCancelEditing: () => void;
  onDeleteReply: (loungePostId: number, replyId: number) => void;
  onDraftBodyChange: (body: string) => void;
  onSaveReply: (loungePostId: number, replyId: number) => void;
  onStartEditingReply: (reply: LoungeReply) => void;
  onTargetHandled: () => void;
  onToggleBookmark: (
    bookmarkableType: 'LoungeReply',
    bookmarkableId: number,
    bookmarked: boolean,
  ) => void;
  onToggleReplyReaction: (
    loungePostId: number,
    replyId: number,
    kind: ReactionKind,
  ) => void;
};

const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';

const noticeClass =
  'mt-4 rounded-xl border border-dashed border-zinc-200 p-4 text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400';

const emptyReplies: LoungeReply[] = [];

export function LoungeRepliesList({
  bookmarkPending,
  deletePending,
  draftBody,
  editingReplyId,
  expanded,
  loungePostId,
  reactionError,
  reactionPending,
  targetElementId,
  updatePending,
  onCancelEditing,
  onDeleteReply,
  onDraftBodyChange,
  onSaveReply,
  onStartEditingReply,
  onTargetHandled,
  onToggleBookmark,
  onToggleReplyReaction,
}: Props) {
  const { data, isLoading, error } = useLoungeReplies(loungePostId, expanded);
  const replies = data?.replies ?? emptyReplies;

  useEffect(() => {
    if (
      !expanded ||
      !targetElementId ||
      !targetElementId.startsWith('lounge-reply-') ||
      !replies.some((reply) => `lounge-reply-${reply.id}` === targetElementId)
    ) {
      return;
    }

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

  if (!expanded) return null;

  if (isLoading) {
    return <p className={subtitleClass}>Loading replies...</p>;
  }

  if (error) {
    return <ErrorState error={error} />;
  }

  if (replies.length === 0) {
    return <p className={noticeClass}>No replies yet.</p>;
  }

  return (
    <ul className="mt-3 space-y-3">
      {replies.map((reply) => (
        <LoungeReplyItem
          key={reply.id}
          bookmarkPending={bookmarkPending}
          deletePending={deletePending}
          draftBody={draftBody}
          isEditing={editingReplyId === reply.id}
          isHighlighted={targetElementId === `lounge-reply-${reply.id}`}
          loungePostId={loungePostId}
          reactionError={reactionError}
          reactionPending={reactionPending}
          reply={reply}
          updatePending={updatePending}
          onCancelEditing={onCancelEditing}
          onDelete={onDeleteReply}
          onDraftBodyChange={onDraftBodyChange}
          onSave={onSaveReply}
          onStartEditing={onStartEditingReply}
          onToggleBookmark={onToggleBookmark}
          onToggleReaction={onToggleReplyReaction}
        />
      ))}
    </ul>
  );
}

import { useState } from 'react';
import type { ApiError, LoungeReply, ReactionKind } from '@forum/shared';
import { Button } from '../../ui/primitives/button/Button';
import { ImageGrid } from '../../ui/media/ImageGrid';
import { BodyWithMentions } from '../posts/BodyWithMentions';
import { joinClasses } from '../../helpers/joinClasses';
import { LoungeReactionControls } from './LoungeReactionControls';
import { LoungeReplyReactionDetailsModal } from './LoungeReplyReactionDetailsModal';
import { LoungeAuthor } from './LoungeAuthor';
import { LoungeEditForm } from './LoungeEditForm';
import { ReportContentModal } from '../reports/ReportContentModal';

type Props = {
  bookmarkPending: boolean;
  deletePending: boolean;
  draftBody: string;
  isEditing: boolean;
  isHighlighted: boolean;
  loungePostId: number;
  reactionError: ApiError | null;
  reactionPending: boolean;
  reply: LoungeReply;
  updatePending: boolean;
  onCancelEditing: () => void;
  onDelete: (loungePostId: number, replyId: number) => void;
  onDraftBodyChange: (body: string) => void;
  onSave: (loungePostId: number, replyId: number) => void;
  onStartEditing: (reply: LoungeReply) => void;
  onToggleBookmark: (
    bookmarkableType: 'LoungeReply',
    bookmarkableId: number,
    bookmarked: boolean,
  ) => void;
  onToggleReaction: (
    loungePostId: number,
    replyId: number,
    kind: ReactionKind,
  ) => void;
};

const postHeaderClass = 'mb-3 flex items-center justify-between gap-3';

const metaClass = 'mt-3 text-xs text-zinc-500 dark:text-zinc-500';

const actionsClass = 'mt-4 flex items-center gap-2';

const replyItemClass =
  'scroll-mt-40 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/50';

const highlightedClass =
  'ring-2 ring-amber-400 bg-amber-50 shadow-lg shadow-amber-500/20 transition-colors duration-1000 dark:ring-amber-300 dark:bg-amber-950/40 dark:shadow-amber-300/10';

export function LoungeReplyItem({
  bookmarkPending,
  deletePending,
  draftBody,
  isEditing,
  isHighlighted,
  loungePostId,
  reactionError,
  reactionPending,
  reply,
  updatePending,
  onCancelEditing,
  onDelete,
  onDraftBodyChange,
  onSave,
  onStartEditing,
  onToggleBookmark,
  onToggleReaction,
}: Props) {
  const [reportOpen, setReportOpen] = useState(false);

  return (
    <li>
      <div
        id={`lounge-reply-${reply.id}`}
        className={joinClasses(
          replyItemClass,
          isHighlighted && highlightedClass,
        )}
      >
        {isEditing ? (
          <LoungeEditForm
            ariaLabel={`Edit lounge reply ${reply.id}`}
            body={draftBody}
            isPending={updatePending}
            onBodyChange={onDraftBodyChange}
            onCancel={onCancelEditing}
            onSave={() => onSave(loungePostId, reply.id)}
          />
        ) : (
          <>
            <div className={postHeaderClass}>
              <LoungeAuthor author={reply.author} />
            </div>

            <BodyWithMentions
              body={reply.body}
              mentionedUsers={reply.mentioned_users}
            />
            <ImageGrid images={reply.images ?? []} />

            <div className={metaClass}>Reply #{reply.id}</div>

            <LoungeReactionControls
              label="lounge reply"
              reactionScore={reply.reaction_score}
              myReaction={reply.my_reaction}
              canReact={reply.can_react}
              isPending={reactionPending}
              error={reactionError}
              onReact={(kind) => onToggleReaction(loungePostId, reply.id, kind)}
              renderDetailsModal={(modalProps) => (
                <LoungeReplyReactionDetailsModal
                  loungePostId={loungePostId}
                  replyId={reply.id}
                  {...modalProps}
                />
              )}
            />
          </>
        )}

        {(reply.can_bookmark ||
          reply.can_report ||
          reply.can_edit ||
          reply.can_delete) &&
          !isEditing && (
            <div className={actionsClass}>
              {reply.can_bookmark && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    onToggleBookmark('LoungeReply', reply.id, reply.bookmarked)
                  }
                  disabled={bookmarkPending}
                >
                  {reply.bookmarked ? 'Saved' : 'Save'}
                </Button>
              )}

              {reply.can_edit && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onStartEditing(reply)}
                >
                  Edit
                </Button>
              )}

              {reply.can_report && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setReportOpen(true)}
                >
                  Report
                </Button>
              )}

              {reply.can_delete && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onDelete(loungePostId, reply.id)}
                  disabled={deletePending}
                >
                  {deletePending ? 'Deleting...' : 'Delete'}
                </Button>
              )}
            </div>
          )}

        {reportOpen && (
          <ReportContentModal
            reportableType="LoungeReply"
            reportableId={reply.id}
            onClose={() => setReportOpen(false)}
          />
        )}
      </div>
    </li>
  );
}

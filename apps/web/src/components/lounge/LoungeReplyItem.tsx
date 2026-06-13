import { useState } from 'react';
import type { ApiError, LoungeReply, ReactionKind } from '@forum/shared';
import { Button } from '../../ui/primitives/button/Button';
import { ImageGrid } from '../../ui/media/ImageGrid';
import { BodyWithMentions } from '../posts/BodyWithMentions';
import { joinClasses } from '../../helpers/joinClasses';
import { BookmarkIcon, DeleteIcon, EditIcon, ReportIcon } from '../../ui/icons';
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

const postHeaderClass =
  'mb-3 flex items-start justify-between gap-4 sm:items-center';

const metaRowClass =
  'flex shrink-0 flex-wrap items-center justify-end gap-2 text-xs text-zinc-500 dark:text-zinc-500';

const timestampClass = 'whitespace-nowrap font-medium';

const scoreBadgeClass =
  'whitespace-nowrap rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-semibold text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200';

const contentClass = 'space-y-4';

const dividerClass = 'my-4 border-t border-zinc-200 dark:border-zinc-800';

const actionBarClass = 'flex flex-wrap items-center justify-between gap-3';

const moderationActionsClass = 'flex flex-wrap items-center gap-2';

const iconActionButtonClass = 'h-9 w-9 shrink-0 !p-0';

const replyItemClass =
  'scroll-mt-40 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/50';

const highlightedClass =
  'ring-2 ring-amber-400 bg-amber-50 shadow-lg shadow-amber-500/20 transition-colors duration-1000 dark:ring-amber-300 dark:bg-amber-950/40 dark:shadow-amber-300/10';

const loungeReplyTimestampFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function formatLoungeReplyTimestamp(value: string) {
  return loungeReplyTimestampFormatter.format(new Date(value));
}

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

              <div className={metaRowClass}>
                <time
                  className={timestampClass}
                  dateTime={reply.created_at}
                  title={formatLoungeReplyTimestamp(reply.created_at)}
                >
                  {formatLoungeReplyTimestamp(reply.created_at)}
                </time>
                <span
                  aria-label="Lounge reply reaction score"
                  className={scoreBadgeClass}
                >
                  Score {reply.reaction_score}
                </span>
              </div>
            </div>

            <div className={contentClass}>
              <BodyWithMentions
                body={reply.body}
                mentionedUsers={reply.mentioned_users}
              />
              <ImageGrid images={reply.images ?? []} />
            </div>

            <div className={dividerClass} />

            <div className={actionBarClass}>
              <div className={moderationActionsClass}>
                {reply.can_bookmark && (
                  <Button
                    variant="secondary"
                    size="sm"
                    className={iconActionButtonClass}
                    aria-label={
                      reply.bookmarked ? 'Remove bookmark' : 'Save reply'
                    }
                    title={reply.bookmarked ? 'Saved' : 'Save'}
                    onClick={() =>
                      onToggleBookmark(
                        'LoungeReply',
                        reply.id,
                        reply.bookmarked,
                      )
                    }
                    disabled={bookmarkPending}
                  >
                    <BookmarkIcon filled={reply.bookmarked} />
                  </Button>
                )}

                {reply.can_edit && (
                  <Button
                    variant="secondary"
                    size="sm"
                    className={iconActionButtonClass}
                    aria-label="Edit reply"
                    title="Edit"
                    onClick={() => onStartEditing(reply)}
                  >
                    <EditIcon />
                  </Button>
                )}

                {reply.can_report && (
                  <Button
                    variant="secondary"
                    size="sm"
                    className={iconActionButtonClass}
                    aria-label="Report reply"
                    title="Report"
                    onClick={() => setReportOpen(true)}
                  >
                    <ReportIcon />
                  </Button>
                )}

                {reply.can_delete && (
                  <Button
                    variant="secondary"
                    size="sm"
                    className={iconActionButtonClass}
                    aria-label="Delete reply"
                    title="Delete"
                    onClick={() => onDelete(loungePostId, reply.id)}
                    disabled={deletePending}
                  >
                    <DeleteIcon />
                  </Button>
                )}
              </div>

              <LoungeReactionControls
                label="lounge reply"
                myReaction={reply.my_reaction}
                canReact={reply.can_react}
                isPending={reactionPending}
                error={reactionError}
                onReact={(kind) =>
                  onToggleReaction(loungePostId, reply.id, kind)
                }
                renderDetailsModal={(modalProps) => (
                  <LoungeReplyReactionDetailsModal
                    loungePostId={loungePostId}
                    replyId={reply.id}
                    {...modalProps}
                  />
                )}
              />
            </div>
          </>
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

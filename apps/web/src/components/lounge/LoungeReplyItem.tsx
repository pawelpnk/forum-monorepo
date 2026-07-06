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
                reactionScore={reply.reaction_score}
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

import { useState } from 'react';
import type { ConversationKind, Message } from '@forum/shared';
import { joinClasses } from '../../helpers/joinClasses';
import { useMessageReactionDetails } from '../../hooks/queries/messages/useMessageReactionDetails';
import { formatMessageTimestamp } from '../../utils/messages/formatMessageTimestamp';
import { Avatar } from '../../ui/media/Avatar';
import { ImageGrid } from '../../ui/media/ImageGrid';
import { UserPresenceDot } from '../../ui/users/UserPresenceDot';

type Props = {
  conversationKind: ConversationKind;
  message: Message;
  onToggleHeart: (messageId: number) => void;
  onMediaLoad?: () => void;
  reactionPending?: boolean;
};

const rowBaseClass = 'flex w-full gap-2';
const mineRowClass = 'justify-end';
const otherRowClass = 'justify-start';
const avatarWrapperClass = 'self-end';

const bubbleBaseClass =
  'max-w-[88%] rounded-2xl px-3 py-2.5 sm:max-w-[78%] sm:px-4 sm:py-3';
const mineBubbleClass =
  'bg-zinc-950 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950';
const otherBubbleClass =
  'border border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100';

const authorClass =
  'mb-1 flex items-center gap-1.5 text-xs font-semibold opacity-80';
const bodyClass = 'whitespace-pre-wrap break-words text-sm leading-6';
const metaClass = 'mt-2 text-xs opacity-70';
const actionsClass = 'mt-2 flex items-center gap-1.5';
const heartClusterClass =
  'relative inline-flex h-6 min-w-6 items-center justify-center';
const iconButtonClass = `inline-flex h-6 min-w-6 items-center justify-center rounded-full border border-zinc-300 
  bg-white px-1.5 text-xs leading-none text-zinc-600 transition hover:bg-zinc-50 disabled:cursor-not-allowed 
  disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-900`;
const activeIconButtonClass =
  'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200';
const staticHeartClass = `${iconButtonClass} ${activeIconButtonClass} pointer-events-none`;
const countButtonClass = `absolute -right-1.5 -bottom-1 z-10 inline-flex h-3 min-w-3 items-center justify-center 
  rounded-full bg-rose-600 px-0.5 text-[10px] font-semibold leading-none text-white shadow-sm 
  ring-1 ring-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-400 dark:ring-zinc-900`;
const seenButtonClass = `${iconButtonClass} px-2`;
const detailsClass =
  'mt-2 rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400';
const detailsTitleClass = 'font-semibold text-zinc-800 dark:text-zinc-200';
const detailsListClass = 'mt-1';
const unreadDetailsClass = 'mt-2';

export function MessageItem({
  conversationKind,
  message,
  onToggleHeart,
  onMediaLoad,
  reactionPending = false,
}: Props) {
  const [showReadDetails, setShowReadDetails] = useState(false);
  const [showReactionDetails, setShowReactionDetails] = useState(false);
  const reactionDetails = useMessageReactionDetails(
    message.conversation_id,
    message.id,
    showReactionDetails,
  );

  const otherReaders = message.read_by.filter(
    (participant) => participant.id !== message.author.id,
  );
  const directSeen = message.mine && otherReaders.length > 0;
  const directMessageStatus =
    conversationKind === 'direct' && message.mine
      ? ` - ${directSeen ? 'Seen' : 'Sent'}`
      : '';
  const showHeartSection = !message.mine || message.heart_count > 0;
  const showHeartAction = !message.mine;
  const showHeartCount = message.heart_count > 0;
  const showSeenDetailsAction = conversationKind === 'room';
  const heartButtonLabel = message.hearted_by_current_user
    ? 'Remove heart'
    : 'Heart message';
  const readByNames = message.read_by
    .map((participant) => participant.username)
    .join(', ');
  const unreadByNames = message.unread_by
    .map((participant) => participant.username)
    .join(', ');
  const heartReactionNames = (reactionDetails.data?.hearts ?? [])
    .map((participant) => participant.username)
    .join(', ');
  const reactionDetailsText = reactionDetails.isLoading
    ? 'Loading...'
    : heartReactionNames || 'Nobody yet';

  return (
    <div
      className={joinClasses(
        rowBaseClass,
        message.mine ? mineRowClass : otherRowClass,
      )}
    >
      {!message.mine && (
        <div className={avatarWrapperClass}>
          <Avatar user={message.author} size="xs" />
        </div>
      )}
      <div
        className={joinClasses(
          bubbleBaseClass,
          message.mine ? mineBubbleClass : otherBubbleClass,
        )}
      >
        {!message.mine && (
          <div className={authorClass}>
            <span>{message.author.username}</span>
            <UserPresenceDot online={message.author.online ?? false} />
          </div>
        )}
        {message.body && <div className={bodyClass}>{message.body}</div>}
        <ImageGrid
          images={message.images ?? []}
          variant="message"
          onMediaLoad={onMediaLoad}
        />
        <div className={metaClass}>
          {formatMessageTimestamp(message.created_at)}
          {directMessageStatus}
        </div>

        <div className={actionsClass}>
          {showHeartSection && (
            <span className={heartClusterClass}>
              {showHeartAction ? (
                <button
                  type="button"
                  className={joinClasses(
                    iconButtonClass,
                    message.hearted_by_current_user
                      ? activeIconButtonClass
                      : null,
                  )}
                  aria-label={heartButtonLabel}
                  aria-pressed={message.hearted_by_current_user}
                  onClick={() => onToggleHeart(message.id)}
                  disabled={reactionPending}
                >
                  ♥
                </button>
              ) : (
                <span className={staticHeartClass} aria-hidden="true">
                  ♥
                </span>
              )}

              {showHeartCount && (
                <button
                  type="button"
                  className={countButtonClass}
                  aria-label="Show heart reactions"
                  onClick={() => setShowReactionDetails((current) => !current)}
                >
                  {message.heart_count}
                </button>
              )}
            </span>
          )}

          {showSeenDetailsAction && (
            <button
              type="button"
              className={seenButtonClass}
              aria-label="Show seen details"
              onClick={() => setShowReadDetails((current) => !current)}
            >
              Seen
            </button>
          )}
        </div>

        {showReadDetails && (
          <div className={detailsClass}>
            <div>
              <div className={detailsTitleClass}>Read by</div>
              <div className={detailsListClass}>
                {readByNames || 'Nobody yet'}
              </div>
            </div>
            <div className={unreadDetailsClass}>
              <div className={detailsTitleClass}>Unread by</div>
              <div className={detailsListClass}>
                {unreadByNames || 'Nobody'}
              </div>
            </div>
          </div>
        )}

        {showReactionDetails && (
          <div className={detailsClass}>
            <div className={detailsTitleClass}>Hearts</div>
            <div className={detailsListClass}>{reactionDetailsText}</div>
          </div>
        )}
      </div>
    </div>
  );
}

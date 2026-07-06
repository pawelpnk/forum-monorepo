import { useState } from 'react';
import type { ConversationKind, Message } from '@forum/shared';
import { joinClasses } from '../../helpers/joinClasses';
import { useMessageReactionDetails } from '../../hooks/queries/messages/useMessageReactionDetails';
import { formatMessageTimestamp } from '../../utils/messages/formatMessageTimestamp';
import { Avatar } from '../../ui/media/Avatar';
import { ImageGrid } from '../../ui/media/ImageGrid';
import { UserPresenceDot } from '../../ui/users/UserPresenceDot';
import {
  rowBaseClass,
  mineRowClass,
  otherRowClass,
  avatarWrapperClass,
  bubbleBaseClass,
  mineBubbleClass,
  otherBubbleClass,
  authorClass,
  bodyClass,
  metaClass,
  actionsClass,
  heartClusterClass,
  iconButtonClass,
  activeIconButtonClass,
  staticHeartClass,
  countButtonClass,
  seenButtonClass,
  detailsClass,
  detailsTitleClass,
  detailsListClass,
  unreadDetailsClass,
} from '../../styles/messages/MessageItem';

type Props = {
  conversationKind: ConversationKind;
  message: Message;
  onToggleHeart: (messageId: number) => void;
  onMediaLoad?: () => void;
  reactionPending?: boolean;
};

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

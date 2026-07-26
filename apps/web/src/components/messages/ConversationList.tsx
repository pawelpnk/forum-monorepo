import { Link } from '@tanstack/react-router';
import type { Conversation } from '@forum/shared';
import { conversationDisplayTitle } from '../../utils/messages/conversationDisplayTitle';
import { UserPresenceDot } from '../../ui/users/UserPresenceDot';
import {
  listClass,
  rowClass,
  titleRowClass,
  previewClass,
  metaClass,
  badgeClass,
  conversationItemClass,
  conversationTitleClass,
} from '../../styles/messages/ConversationList';

type Props = {
  conversations: Conversation[];
  activeConversationId: number | null;
  currentUserId: number | null;
};

const EMPTY_CONVERSATION_PREVIEW = 'No messages yet.';
const PEOPLE_SUFFIX = 'people';
const DIRECT_CONVERSATION_META = 'Direct';

export function ConversationList({
  conversations,
  activeConversationId,
  currentUserId,
}: Props) {
  return (
    <ul className={listClass}>
      {conversations.map((conversation) => {
        const hasOnlineParticipant = conversation.participants.some(
          (participant) =>
            participant.id !== currentUserId && participant.online,
        );
        const isActiveConversation = conversation.id === activeConversationId;
        const unreadCount = conversation.unread_count;
        const hasUnreadMessages = unreadCount > 0;
        const conversationTitle = conversationDisplayTitle(
          conversation,
          currentUserId,
        );
        const conversationParams = {
          conversationId: String(conversation.id),
        };
        const ariaCurrent = isActiveConversation ? 'page' : undefined;
        const previewText = conversation.last_message
          ? conversation.last_message.body
          : EMPTY_CONVERSATION_PREVIEW;
        const isRoomConversation = conversation.kind === 'room';
        const metaText = isRoomConversation
          ? `${conversation.participants.length} ${PEOPLE_SUFFIX}`
          : DIRECT_CONVERSATION_META;
        const itemClassName = conversationItemClass(
          isActiveConversation,
          hasUnreadMessages,
        );
        const titleClassName = conversationTitleClass(hasUnreadMessages);

        return (
          <li key={conversation.id}>
            <Link
              to="/messages/$conversationId"
              params={conversationParams}
              aria-current={ariaCurrent}
              className={itemClassName}
            >
              <div className={rowClass}>
                <div>
                  <div className={titleRowClass}>
                    <div className={titleClassName}>{conversationTitle}</div>
                    <UserPresenceDot online={hasOnlineParticipant} />
                  </div>
                  <div className={previewClass}>{previewText}</div>
                </div>

                {hasUnreadMessages && (
                  <span className={badgeClass}>{unreadCount}</span>
                )}
              </div>

              <div className={metaClass}>{metaText}</div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

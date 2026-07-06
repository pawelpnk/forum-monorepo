import { Link } from '@tanstack/react-router';
import type { Conversation } from '@forum/shared';
import { conversationDisplayTitle } from '../../utils/messages/conversationDisplayTitle';
import { UserPresenceDot } from '../../ui/users/UserPresenceDot';
import {
  listClass,
  itemClass,
  activeItemClass,
  inactiveItemClass,
  unreadItemClass,
  rowClass,
  titleClass,
  titleRowClass,
  unreadTitleClass,
  previewClass,
  metaClass,
  badgeClass,
} from '../../styles/messages/ConversationList';

type Props = {
  conversations: Conversation[];
  activeConversationId: number | null;
  currentUserId: number | null;
};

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

        return (
          <li key={conversation.id}>
            <Link
              to="/messages/$conversationId"
              params={{ conversationId: String(conversation.id) }}
              aria-current={
                conversation.id === activeConversationId ? 'page' : undefined
              }
              data-unread={conversation.unread_count > 0 ? 'true' : undefined}
              className={`${itemClass} ${
                conversation.id === activeConversationId
                  ? activeItemClass
                  : conversation.unread_count > 0
                    ? unreadItemClass
                    : inactiveItemClass
              }`}
            >
              <div className={rowClass}>
                <div>
                  <div className={titleRowClass}>
                    <div
                      className={`${titleClass} ${
                        conversation.unread_count > 0 ? unreadTitleClass : ''
                      }`}
                    >
                      {conversationDisplayTitle(conversation, currentUserId)}
                    </div>
                    <UserPresenceDot online={hasOnlineParticipant} />
                  </div>
                  <div className={previewClass}>
                    {conversation.last_message
                      ? conversation.last_message.body
                      : 'No messages yet.'}
                  </div>
                </div>

                {conversation.unread_count > 0 && (
                  <span className={badgeClass}>
                    {conversation.unread_count}
                  </span>
                )}
              </div>

              <div className={metaClass}>
                {conversation.kind === 'room'
                  ? `${conversation.participants.length} people`
                  : 'Direct'}
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

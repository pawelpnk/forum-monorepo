import { Link } from '@tanstack/react-router';
import type { Conversation } from '@forum/shared';
import { conversationDisplayTitle } from '../../utils/messages/conversationDisplayTitle';
import { UserPresenceDot } from '../../ui/users/UserPresenceDot';

type Props = {
  conversations: Conversation[];
  activeConversationId: number | null;
  currentUserId: number | null;
};

const listClass = 'space-y-2';

const itemClass =
  'block rounded-xl border p-3 text-left transition hover:bg-zinc-50 dark:hover:bg-zinc-900';

const activeItemClass =
  'border-zinc-400 bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900';

const inactiveItemClass =
  'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950';

const unreadItemClass =
  'border-zinc-300 bg-zinc-50 shadow-sm dark:border-zinc-700 dark:bg-zinc-900';

const rowClass = 'flex items-start justify-between gap-3';

const titleClass = 'text-sm font-semibold text-zinc-950 dark:text-zinc-50';
const titleRowClass = 'flex items-center gap-1.5';

const unreadTitleClass = 'font-bold';

const previewClass =
  'mt-1 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400';

const metaClass = 'mt-2 text-xs text-zinc-500 dark:text-zinc-500';

const badgeClass =
  'min-w-6 rounded-full bg-rose-600 px-2 py-0.5 text-center text-xs font-semibold text-white';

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

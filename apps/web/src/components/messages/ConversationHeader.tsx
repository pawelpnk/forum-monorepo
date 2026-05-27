import type { Conversation } from '@forum/shared';
import { Button } from '../../ui/primitives/button/Button';
import { conversationDisplayTitle } from '../../utils/messages/conversationDisplayTitle';
import { UserPresenceDot } from '../../ui/users/UserPresenceDot';

type Props = {
  conversation: Conversation | null;
  currentUserId: number | null;
  showAddMembers: boolean;
  onToggleAddMembers: () => void;
};

const headerClass =
  'shrink-0 border-b border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950';
const headerRowClass = 'flex items-start justify-between gap-3';
const headerActionClass = 'shrink-0';
const titleClass = 'text-lg font-semibold text-zinc-950 dark:text-zinc-50';
const titleRowClass = 'flex items-center gap-2';
const subtitleClass = 'mt-1 text-sm text-zinc-500 dark:text-zinc-400';

export function ConversationHeader({
  conversation,
  currentUserId,
  showAddMembers,
  onToggleAddMembers,
}: Props) {
  const canAddMembers =
    conversation?.kind === 'room' && conversation.can_add_members;
  const hasOnlineParticipant =
    conversation?.participants.some(
      (participant) => participant.id !== currentUserId && participant.online,
    ) ?? false;

  return (
    <div className={headerClass}>
      <div className={headerRowClass}>
        <div>
          <div className={titleRowClass}>
            <h1 className={titleClass}>
              {conversation
                ? conversationDisplayTitle(conversation, currentUserId)
                : 'Messages'}
            </h1>
            {conversation && <UserPresenceDot online={hasOnlineParticipant} />}
          </div>
          {conversation && (
            <p className={subtitleClass}>
              {conversation.kind === 'room'
                ? `${conversation.participants.length} people`
                : 'Direct conversation'}
            </p>
          )}
        </div>

        {canAddMembers && (
          <Button
            variant="secondary"
            size="sm"
            className={headerActionClass}
            aria-expanded={showAddMembers}
            onClick={onToggleAddMembers}
          >
            Add members
          </Button>
        )}
      </div>
    </div>
  );
}

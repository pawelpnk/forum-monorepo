import type { Conversation } from '@forum/shared';
import { Button } from '../../ui/primitives/button/Button';
import { conversationDisplayTitle } from '../../utils/messages/conversationDisplayTitle';
import { UserPresenceDot } from '../../ui/users/UserPresenceDot';
import {
  headerClass,
  headerRowClass,
  headerActionClass,
  backButtonClass,
  titleBlockClass,
  titleClass,
  titleRowClass,
  subtitleClass,
} from '../../styles/messages/ConversationHeader';

type Props = {
  conversation: Conversation | null;
  currentUserId: number | null;
  showAddMembers: boolean;
  showBackButton?: boolean;
  onBack?: () => void;
  onToggleAddMembers: () => void;
};

export function ConversationHeader({
  conversation,
  currentUserId,
  showAddMembers,
  showBackButton = false,
  onBack,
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
      {showBackButton && onBack && (
        <Button
          variant="secondary"
          size="sm"
          className={backButtonClass}
          onClick={onBack}
        >
          &larr; Conversations
        </Button>
      )}

      <div className={headerRowClass}>
        <div className={titleBlockClass}>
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

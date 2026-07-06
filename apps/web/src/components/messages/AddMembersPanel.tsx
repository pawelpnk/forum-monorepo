import type { Conversation } from '@forum/shared';
import { Button } from '../../ui/primitives/button/Button';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { useAddConversationMembers } from '../../hooks/queries/messages/useAddConversationMembers';
import { useUserSearchPicker } from '../../hooks/ui/messages/useUserSearchPicker';
import { UserSearchPicker } from '../../hooks/ui/messages/UserSearchPicker';
import {
  panelClass,
  titleClass,
  pickerWrapperClass,
  footerClass,
  footerButtonsClass,
} from '../../styles/messages/AddMembersPanel';

type Props = {
  conversation: Conversation;
  onAdded?: () => void;
  onCancel: () => void;
};

export function AddMembersPanel({ conversation, onAdded, onCancel }: Props) {
  const addMembers = useAddConversationMembers();
  const remainingSlots = 10 - conversation.participants.length;
  const userPicker = useUserSearchPicker({
    excludeUserIds: conversation.participants.map(
      (participant) => participant.id,
    ),
    maxSelected: remainingSlots,
  });
  const disabled = addMembers.isPending || remainingSlots <= 0;

  async function submit() {
    await addMembers.mutateAsync({
      conversationId: conversation.id,
      userIds: userPicker.selectedUserIds,
    });
    userPicker.reset();
    onAdded?.();
  }

  return (
    <div className={panelClass}>
      <h3 className={titleClass}>Add people</h3>

      {addMembers.error && <ErrorState error={addMembers.error} />}

      <div className={pickerWrapperClass}>
        <UserSearchPicker
          inputId={`add-members-${conversation.id}`}
          picker={userPicker}
          disabled={
            disabled || userPicker.selectedUsers.length >= remainingSlots
          }
        />
      </div>

      <div className={footerClass}>
        <div className={footerButtonsClass}>
          <Button
            variant="secondary"
            onClick={onCancel}
            disabled={addMembers.isPending}
          >
            Cancel
          </Button>

          <Button
            onClick={() => void submit()}
            disabled={
              addMembers.isPending || userPicker.selectedUsers.length === 0
            }
          >
            {addMembers.isPending ? 'Adding...' : 'Add people'}
          </Button>
        </div>
      </div>
    </div>
  );
}

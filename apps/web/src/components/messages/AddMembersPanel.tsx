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

const MAX_CONVERSATION_SLOTS = 10;

export function AddMembersPanel({ conversation, onAdded, onCancel }: Props) {
  const addMembers = useAddConversationMembers();
  const participantIds = conversation.participants.map(
    (participant) => participant.id,
  );
  const remainingSlots =
    MAX_CONVERSATION_SLOTS - conversation.participants.length;
  const userPicker = useUserSearchPicker({
    excludeUserIds: participantIds,
    maxSelected: remainingSlots,
  });
  const selectedUsersCount = userPicker.selectedUsers.length;
  const pickerBaseDisabled = addMembers.isPending || remainingSlots <= 0;
  const maxSlotsSelected = selectedUsersCount >= remainingSlots;
  const pickerDisabled = pickerBaseDisabled || maxSlotsSelected;
  const pickerInputId = `add-members-${conversation.id}`;
  const cancelDisabled = addMembers.isPending;
  const submitDisabled = addMembers.isPending || selectedUsersCount === 0;
  const submitLabel = addMembers.isPending ? 'Adding...' : 'Add people';

  async function submit() {
    await addMembers.mutateAsync({
      conversationId: conversation.id,
      userIds: userPicker.selectedUserIds,
    });
    userPicker.reset();
    onAdded?.();
  }

  function handleSubmit() {
    void submit();
  }

  return (
    <div className={panelClass}>
      <h3 className={titleClass}>Add people</h3>

      {addMembers.error && <ErrorState error={addMembers.error} />}

      <div className={pickerWrapperClass}>
        <UserSearchPicker
          inputId={pickerInputId}
          picker={userPicker}
          disabled={pickerDisabled}
        />
      </div>

      <div className={footerClass}>
        <div className={footerButtonsClass}>
          <Button
            variant="secondary"
            onClick={onCancel}
            disabled={cancelDisabled}
          >
            Cancel
          </Button>

          <Button onClick={handleSubmit} disabled={submitDisabled}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

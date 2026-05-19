import type { Conversation } from '@forum/shared';
import { useState } from 'react';
import { Button } from '../../ui/primitives/button/Button';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { useAddConversationMembers } from '../../hooks/queries/messages/useAddConversationMembers';
import { UserSearchPicker, type PickedUser } from './UserSearchPicker';

type Props = {
  conversation: Conversation;
};

const panelClass =
  'rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950';
const titleClass = 'text-sm font-semibold text-zinc-950 dark:text-zinc-50';
const selectedClass = 'mt-3 flex flex-wrap gap-2';
const chipClass =
  'inline-flex items-center gap-2 rounded-full border border-zinc-300 px-3 py-1 text-xs text-zinc-700 dark:border-zinc-700 dark:text-zinc-200';
const footerClass = 'mt-4';

export function AddMembersPanel({ conversation }: Props) {
  const [selectedUsers, setSelectedUsers] = useState<PickedUser[]>([]);
  const addMembers = useAddConversationMembers();
  const remainingSlots = 10 - conversation.participants.length;
  const disabled = addMembers.isPending || remainingSlots <= 0;

  function addSelectedUser(user: PickedUser) {
    if (selectedUsers.some((selected) => selected.id === user.id)) return;
    if (selectedUsers.length >= remainingSlots) return;

    setSelectedUsers((current) => [...current, user]);
  }

  async function submit() {
    await addMembers.mutateAsync({
      conversationId: conversation.id,
      userIds: selectedUsers.map((user) => user.id),
    });
    setSelectedUsers([]);
  }

  return (
    <div className={panelClass}>
      <h3 className={titleClass}>Add people</h3>

      {addMembers.error && <ErrorState error={addMembers.error} />}

      <div className="mt-3">
        <UserSearchPicker
          inputId={`add-members-${conversation.id}`}
          excludeUserIds={[
            ...conversation.participants.map((participant) => participant.id),
            ...selectedUsers.map((user) => user.id),
          ]}
          onPick={addSelectedUser}
          disabled={disabled || selectedUsers.length >= remainingSlots}
        />
      </div>

      {selectedUsers.length > 0 && (
        <div className={selectedClass}>
          {selectedUsers.map((user) => (
            <span key={user.id} className={chipClass}>
              {user.username}
              <button
                type="button"
                onClick={() =>
                  setSelectedUsers((current) =>
                    current.filter((selected) => selected.id !== user.id),
                  )
                }
                disabled={addMembers.isPending}
              >
                Remove
              </button>
            </span>
          ))}
        </div>
      )}

      <div className={footerClass}>
        <Button
          onClick={() => void submit()}
          disabled={addMembers.isPending || selectedUsers.length === 0}
        >
          {addMembers.isPending ? 'Adding...' : 'Add people'}
        </Button>
      </div>
    </div>
  );
}

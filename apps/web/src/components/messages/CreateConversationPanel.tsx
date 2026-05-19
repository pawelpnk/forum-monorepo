import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '../../ui/primitives/button/Button';
import { Input } from '../../ui/primitives/input/Input';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { useCreateDirectConversation } from '../../hooks/queries/messages/useCreateDirectConversation';
import { useCreateRoomConversation } from '../../hooks/queries/messages/useCreateRoomConversation';
import { UserSearchPicker, type PickedUser } from './UserSearchPicker';

type Props = {
  currentUserId: number;
};

type Mode = 'direct' | 'room';

const panelClass =
  'rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950';
const headerClass = 'flex items-center justify-between gap-3';
const titleClass = 'text-sm font-semibold text-zinc-950 dark:text-zinc-50';
const modeClass = 'flex gap-2';
const sectionClass = 'mt-4 space-y-4';
const selectedClass = 'flex flex-wrap gap-2';
const chipClass =
  'inline-flex items-center gap-2 rounded-full border border-zinc-300 px-3 py-1 text-xs text-zinc-700 dark:border-zinc-700 dark:text-zinc-200';
const helperClass = 'text-sm text-zinc-500 dark:text-zinc-400';

export function CreateConversationPanel({ currentUserId }: Props) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('direct');
  const [selectedUsers, setSelectedUsers] = useState<PickedUser[]>([]);
  const [title, setTitle] = useState('');
  const createDirect = useCreateDirectConversation();
  const createRoom = useCreateRoomConversation();
  const error = createDirect.error ?? createRoom.error;
  const isPending = createDirect.isPending || createRoom.isPending;
  const maxRoomInvitees = 9;

  function addSelectedUser(user: PickedUser) {
    if (selectedUsers.some((selected) => selected.id === user.id)) return;
    if (mode === 'room' && selectedUsers.length >= maxRoomInvitees) return;

    setSelectedUsers((current) => [...current, user]);
  }

  function removeSelectedUser(userId: number) {
    setSelectedUsers((current) =>
      current.filter((selected) => selected.id !== userId),
    );
  }

  async function startDirect(user: PickedUser) {
    const response = await createDirect.mutateAsync({ userId: user.id });
    await navigate({
      to: '/messages/$conversationId',
      params: { conversationId: String(response.conversation.id) },
    });
  }

  async function createRoomConversation() {
    const response = await createRoom.mutateAsync({
      title,
      userIds: selectedUsers.map((user) => user.id),
    });
    setSelectedUsers([]);
    setTitle('');
    await navigate({
      to: '/messages/$conversationId',
      params: { conversationId: String(response.conversation.id) },
    });
  }

  return (
    <div className={panelClass}>
      <div className={headerClass}>
        <h2 className={titleClass}>New conversation</h2>
        <div className={modeClass}>
          <Button
            variant={mode === 'direct' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => {
              setMode('direct');
              setSelectedUsers([]);
            }}
          >
            Direct
          </Button>
          <Button
            variant={mode === 'room' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => {
              setMode('room');
              setSelectedUsers([]);
            }}
          >
            Room
          </Button>
        </div>
      </div>

      <div className={sectionClass}>
        {error && <ErrorState error={error} />}

        {mode === 'direct' && (
          <UserSearchPicker
            inputId="direct-message-user-search"
            excludeUserIds={[currentUserId]}
            onPick={(user) => void startDirect(user)}
            disabled={isPending}
          />
        )}

        {mode === 'room' && (
          <>
            <div>
              <label className={titleClass} htmlFor="room-title">
                Room name
              </label>
              <Input
                id="room-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="mt-2"
                disabled={isPending}
              />
            </div>

            <UserSearchPicker
              inputId="room-user-search"
              excludeUserIds={[
                currentUserId,
                ...selectedUsers.map((user) => user.id),
              ]}
              onPick={addSelectedUser}
              disabled={isPending || selectedUsers.length >= maxRoomInvitees}
            />

            {selectedUsers.length > 0 && (
              <div className={selectedClass}>
                {selectedUsers.map((user) => (
                  <span key={user.id} className={chipClass}>
                    {user.username}
                    <button
                      type="button"
                      onClick={() => removeSelectedUser(user.id)}
                      disabled={isPending}
                    >
                      Remove
                    </button>
                  </span>
                ))}
              </div>
            )}

            <p className={helperClass}>
              Rooms can include up to 10 people including you.
            </p>

            <Button
              onClick={() => void createRoomConversation()}
              disabled={isPending || selectedUsers.length === 0}
            >
              {isPending ? 'Creating...' : 'Create room'}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

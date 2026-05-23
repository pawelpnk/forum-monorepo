import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '../../ui/primitives/button/Button';
import { Input } from '../../ui/primitives/input/Input';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { useCreateDirectConversation } from '../../hooks/queries/messages/useCreateDirectConversation';
import { useCreateRoomConversation } from '../../hooks/queries/messages/useCreateRoomConversation';
import {
  type PickedUser,
  useUserSearchPicker,
} from '../../hooks/ui/messages/useUserSearchPicker';
import { UserSearchPicker } from '../../hooks/ui/messages/UserSearchPicker';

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
const roomTitleInputClass = 'mt-2';
const helperClass = 'text-sm text-zinc-500 dark:text-zinc-400';

export function CreateConversationPanel({ currentUserId }: Props) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('direct');
  const [title, setTitle] = useState('');
  const maxRoomInvitees = 9;
  const createDirect = useCreateDirectConversation();
  const createRoom = useCreateRoomConversation();
  const error = createDirect.error ?? createRoom.error;
  const isPending = createDirect.isPending || createRoom.isPending;
  const directUserPicker = useUserSearchPicker({
    excludeUserIds: [currentUserId],
    onPick: (user) => {
      void startDirect(user);
    },
    selectionMode: 'none',
  });
  const roomUserPicker = useUserSearchPicker({
    excludeUserIds: [currentUserId],
    maxSelected: maxRoomInvitees,
  });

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
      userIds: roomUserPicker.selectedUserIds,
    });
    roomUserPicker.reset();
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
              roomUserPicker.reset();
            }}
          >
            Direct
          </Button>
          <Button
            variant={mode === 'room' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => {
              setMode('room');
              directUserPicker.reset();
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
            picker={directUserPicker}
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
                className={roomTitleInputClass}
                disabled={isPending}
              />
            </div>

            <UserSearchPicker
              inputId="room-user-search"
              picker={roomUserPicker}
              disabled={
                isPending ||
                roomUserPicker.selectedUsers.length >= maxRoomInvitees
              }
            />

            <p className={helperClass}>
              Rooms can include up to 10 people including you.
            </p>

            <Button
              onClick={() => void createRoomConversation()}
              disabled={isPending || roomUserPicker.selectedUsers.length === 0}
            >
              {isPending ? 'Creating...' : 'Create room'}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

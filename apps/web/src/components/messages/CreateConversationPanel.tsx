import { useState, type ChangeEvent } from 'react';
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
import {
  panelClass,
  headerClass,
  titleClass,
  modeClass,
  sectionClass,
  roomTitleInputClass,
  helperClass,
} from '../../styles/messages/CreateConversationPanel';

type Props = {
  currentUserId: number;
};

type Mode = 'direct' | 'room';

const MAX_ROOM_INVITEES = 9;
const DIRECT_USER_SEARCH_INPUT_ID = 'direct-message-user-search';
const ROOM_TITLE_INPUT_ID = 'room-title';
const ROOM_USER_SEARCH_INPUT_ID = 'room-user-search';
const NEW_CONVERSATION_TITLE = 'New conversation';
const DIRECT_MODE_LABEL = 'Direct';
const ROOM_MODE_LABEL = 'Room';
const ROOM_NAME_LABEL = 'Room name';
const ROOM_HELPER_TEXT = 'Rooms can include up to 10 people including you.';
const CREATING_ROOM_LABEL = 'Creating...';
const CREATE_ROOM_LABEL = 'Create room';

export function CreateConversationPanel({ currentUserId }: Props) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('direct');
  const [title, setTitle] = useState('');
  const createDirect = useCreateDirectConversation();
  const createRoom = useCreateRoomConversation();
  const error = createDirect.error ?? createRoom.error;
  const isPending = createDirect.isPending || createRoom.isPending;
  const isDirectMode = mode === 'direct';
  const isRoomMode = mode === 'room';
  const directModeVariant = isDirectMode ? 'primary' : 'secondary';
  const roomModeVariant = isRoomMode ? 'primary' : 'secondary';
  const directUserPicker = useUserSearchPicker({
    excludeUserIds: [currentUserId],
    onPick: (user) => {
      void startDirect(user);
    },
    selectionMode: 'none',
  });
  const roomUserPicker = useUserSearchPicker({
    excludeUserIds: [currentUserId],
    maxSelected: MAX_ROOM_INVITEES,
  });
  const selectedRoomUsersCount = roomUserPicker.selectedUsers.length;
  const roomInviteLimitReached = selectedRoomUsersCount >= MAX_ROOM_INVITEES;
  const roomPickerDisabled = isPending || roomInviteLimitReached;
  const createRoomDisabled = isPending || selectedRoomUsersCount === 0;
  const createRoomLabel = isPending ? CREATING_ROOM_LABEL : CREATE_ROOM_LABEL;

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

  function selectDirectMode() {
    setMode('direct');
    roomUserPicker.reset();
  }

  function selectRoomMode() {
    setMode('room');
    directUserPicker.reset();
  }

  function handleCreateRoomConversation() {
    void createRoomConversation();
  }

  function changeTitle(event: ChangeEvent<HTMLInputElement>) {
    setTitle(event.target.value);
  }

  return (
    <div className={panelClass}>
      <div className={headerClass}>
        <h2 className={titleClass}>{NEW_CONVERSATION_TITLE}</h2>
        <div className={modeClass}>
          <Button
            variant={directModeVariant}
            size="sm"
            onClick={selectDirectMode}
          >
            {DIRECT_MODE_LABEL}
          </Button>
          <Button variant={roomModeVariant} size="sm" onClick={selectRoomMode}>
            {ROOM_MODE_LABEL}
          </Button>
        </div>
      </div>

      <div className={sectionClass}>
        {error && <ErrorState error={error} />}

        {isDirectMode && (
          <UserSearchPicker
            inputId={DIRECT_USER_SEARCH_INPUT_ID}
            picker={directUserPicker}
            disabled={isPending}
          />
        )}

        {isRoomMode && (
          <>
            <div>
              <label className={titleClass} htmlFor={ROOM_TITLE_INPUT_ID}>
                {ROOM_NAME_LABEL}
              </label>
              <Input
                id={ROOM_TITLE_INPUT_ID}
                value={title}
                onChange={changeTitle}
                className={roomTitleInputClass}
                disabled={isPending}
              />
            </div>

            <UserSearchPicker
              inputId={ROOM_USER_SEARCH_INPUT_ID}
              picker={roomUserPicker}
              disabled={roomPickerDisabled}
            />

            <p className={helperClass}>{ROOM_HELPER_TEXT}</p>

            <Button
              onClick={handleCreateRoomConversation}
              disabled={createRoomDisabled}
            >
              {createRoomLabel}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Message } from '@forum/shared';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { useAuthAccess } from '../../ui/auth/useAuthAccess';
import { mergeById } from '../../helpers/mergeById';
import { useConversation } from '../../hooks/queries/messages/useConversation';
import { useMessages } from '../../hooks/queries/messages/useMessages';
import { useFetchMessagesPage } from '../../hooks/queries/messages/useFetchMessagesPage';
import { useMarkConversationRead } from '../../hooks/queries/messages/useMarkConversationRead';
import { useConversationSocket } from '../../hooks/ui/messages/useConversationSocket';
import { useConversationScroll } from '../../hooks/ui/messages/useConversationScroll';
import { AddMembersPanel } from './AddMembersPanel';
import { ConversationHeader } from './ConversationHeader';
import { ConversationMessagesList } from './ConversationMessagesList';
import { MessageComposer } from './MessageComposer';
import {
  shellClass,
  contentPaddingClass,
  loadingClass,
  addMembersWrapperClass,
} from '../../styles/messages/ConversationView';

type Props = {
  conversationId: number | null;
  currentUserId: number | null;
  showBackButton?: boolean;
  onBack?: () => void;
};

type OlderMessagesState = {
  conversationId: number | null;
  messages: Message[];
  hasMore: boolean | null;
  nextBeforeId: number | null;
  isLoading: boolean;
  error: unknown;
};

const NO_CONVERSATION_SELECTED_TITLE = 'No conversation selected.';
const NO_CONVERSATION_SELECTED_DESCRIPTION =
  'Pick a conversation or start a new one.';
const LOADING_CONVERSATION_LABEL = 'Loading conversation...';

export function ConversationView({
  conversationId,
  currentUserId,
  showBackButton = false,
  onBack,
}: Props) {
  const fetchMessagesPage = useFetchMessagesPage();
  const { isAuthenticated } = useAuthAccess();
  const [addMembersConversationId, setAddMembersConversationId] = useState<
    number | null
  >(null);
  const [olderState, setOlderState] = useState<OlderMessagesState>({
    conversationId: null,
    messages: [],
    hasMore: null,
    nextBeforeId: null,
    isLoading: false,
    error: null,
  });
  const lastMarkedReadId = useRef<number | null>(null);

  const conversation = useConversation(conversationId, isAuthenticated);
  const latestMessages = useMessages(conversationId, null, isAuthenticated);
  const markRead = useMarkConversationRead();

  useConversationSocket(conversationId);

  const activeConversation = conversation.data?.conversation;
  const hasSelectedConversation = conversationId !== null;
  const showAddMembers = addMembersConversationId === conversationId;
  const isRoomConversation = activeConversation?.kind === 'room';
  const canAddMembers = Boolean(
    isRoomConversation && activeConversation?.can_add_members,
  );
  const activeOlderState =
    olderState.conversationId === conversationId ? olderState : null;
  const messages = useMemo(
    () =>
      mergeById(
        activeOlderState?.messages ?? [],
        latestMessages.data?.messages ?? [],
      ),
    [activeOlderState?.messages, latestMessages.data?.messages],
  );
  const hasMore =
    activeOlderState?.hasMore ?? latestMessages.data?.has_more ?? false;
  const nextBeforeId =
    activeOlderState?.nextBeforeId ??
    latestMessages.data?.next_before_id ??
    null;
  const error =
    conversation.error ??
    latestMessages.error ??
    activeOlderState?.error ??
    markRead.error;
  const showAddMembersPanel = Boolean(canAddMembers && showAddMembers);
  const isInitialLoading = conversation.isLoading || latestMessages.isLoading;
  const showErrorState = Boolean(error);
  const showLoadingState = !showErrorState && isInitialLoading;
  const showConversationContent =
    !showErrorState && Boolean(activeConversation);
  const isLoadingOlderMessages = activeOlderState?.isLoading ?? false;
  const canLoadOlderMessages = hasSelectedConversation && nextBeforeId !== null;
  const {
    messagesRef,
    handleMessagesScroll,
    handleMediaLoad,
    prepareForOlderMessages,
  } = useConversationScroll({ conversationId, messages });

  useEffect(() => {
    lastMarkedReadId.current = null;
  }, [conversationId]);

  const newestMessageId = useMemo(
    () => messages[messages.length - 1]?.id ?? null,
    [messages],
  );

  useEffect(() => {
    if (!conversationId || !newestMessageId) return;
    if (lastMarkedReadId.current === newestMessageId) return;

    lastMarkedReadId.current = newestMessageId;
    markRead.mutate({ conversationId, messageId: newestMessageId });
  }, [conversationId, markRead, newestMessageId]);

  async function loadOlderMessages() {
    if (
      !canLoadOlderMessages ||
      conversationId === null ||
      nextBeforeId === null
    ) {
      return;
    }

    setOlderState((current) => {
      const currentMessages =
        current.conversationId === conversationId ? current.messages : [];

      return {
        conversationId,
        messages: currentMessages,
        hasMore,
        nextBeforeId,
        isLoading: true,
        error: null,
      };
    });

    try {
      const data = await fetchMessagesPage(conversationId, nextBeforeId);

      prepareForOlderMessages();
      setOlderState((current) => {
        const currentMessages =
          current.conversationId === conversationId ? current.messages : [];

        return {
          conversationId,
          messages: mergeById(data.messages, currentMessages),
          hasMore: data.has_more,
          nextBeforeId: data.next_before_id,
          isLoading: false,
          error: null,
        };
      });
    } catch (loadError) {
      setOlderState((current) => {
        const currentMessages =
          current.conversationId === conversationId ? current.messages : [];

        return {
          conversationId,
          messages: currentMessages,
          hasMore,
          nextBeforeId,
          isLoading: false,
          error: loadError,
        };
      });
    }
  }

  function handleLoadOlderMessages() {
    void loadOlderMessages();
  }

  function closeAddMembersPanel() {
    setAddMembersConversationId(null);
  }

  function toggleAddMembers() {
    setAddMembersConversationId((current) =>
      activeConversation && current === activeConversation.id
        ? null
        : (activeConversation?.id ?? null),
    );
  }

  if (!hasSelectedConversation) {
    return (
      <div className={shellClass}>
        <div className={contentPaddingClass}>
          <EmptyState
            title={NO_CONVERSATION_SELECTED_TITLE}
            description={NO_CONVERSATION_SELECTED_DESCRIPTION}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={shellClass}>
      <ConversationHeader
        conversation={activeConversation ?? null}
        currentUserId={currentUserId}
        showAddMembers={showAddMembers}
        showBackButton={showBackButton}
        onBack={onBack}
        onToggleAddMembers={toggleAddMembers}
      />

      {showErrorState && (
        <div className={contentPaddingClass}>
          <ErrorState error={error} />
        </div>
      )}

      {showLoadingState && (
        <div className={loadingClass}>{LOADING_CONVERSATION_LABEL}</div>
      )}

      {showConversationContent && activeConversation && (
        <>
          <ConversationMessagesList
            messages={messages}
            hasMore={hasMore}
            isLoadingMessages={latestMessages.isLoading}
            isLoadingOlder={isLoadingOlderMessages}
            nextBeforeId={nextBeforeId}
            messagesRef={messagesRef}
            onScroll={handleMessagesScroll}
            onMediaLoad={handleMediaLoad}
            onLoadOlder={handleLoadOlderMessages}
            conversationKind={activeConversation.kind}
            conversationId={conversationId}
          />

          {showAddMembersPanel && (
            <div className={addMembersWrapperClass}>
              <AddMembersPanel
                conversation={activeConversation}
                onAdded={closeAddMembersPanel}
                onCancel={closeAddMembersPanel}
              />
            </div>
          )}

          <MessageComposer conversationId={conversationId} />
        </>
      )}
    </div>
  );
}

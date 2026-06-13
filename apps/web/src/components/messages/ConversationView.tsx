import { useEffect, useMemo, useRef, useState } from 'react';
import { getMessages, type Message } from '@forum/shared';
import { useQueryClient } from '@tanstack/react-query';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { useAuth } from '../../ui/auth/useAuth';
import { mergeById } from '../../helpers/mergeById';
import { useConversation } from '../../hooks/queries/messages/useConversation';
import { useMessages } from '../../hooks/queries/messages/useMessages';
import { useCreateMessage } from '../../hooks/queries/messages/useCreateMessage';
import { useMarkConversationRead } from '../../hooks/queries/messages/useMarkConversationRead';
import { useToggleMessageReaction } from '../../hooks/queries/messages/useToggleMessageReaction';
import { useConversationSocket } from '../../hooks/ui/messages/useConversationSocket';
import { useConversationScroll } from '../../hooks/ui/messages/useConversationScroll';
import { AddMembersPanel } from './AddMembersPanel';
import { ConversationHeader } from './ConversationHeader';
import { ConversationMessagesList } from './ConversationMessagesList';
import { MessageComposer } from './MessageComposer';
import { api } from '../../app/api';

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

const shellClass =
  'flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950';
const contentPaddingClass = 'p-3 sm:p-4';
const loadingClass = 'p-3 text-sm text-zinc-500 dark:text-zinc-400 sm:p-4';
const addMembersWrapperClass = 'shrink-0 p-3 pt-0 sm:p-4 sm:pt-0';

export function ConversationView({
  conversationId,
  currentUserId,
  showBackButton = false,
  onBack,
}: Props) {
  const queryClient = useQueryClient();
  const { status } = useAuth();
  const isAuthenticated = status === 'authenticated';
  const [body, setBody] = useState('');
  const [images, setImages] = useState<File[]>([]);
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
  const createMessage = useCreateMessage();
  const markRead = useMarkConversationRead();
  const toggleReaction = useToggleMessageReaction();

  useConversationSocket(conversationId);

  const activeConversation = conversation.data?.conversation;
  const showAddMembers = addMembersConversationId === conversationId;
  const canAddMembers =
    activeConversation?.kind === 'room' && activeConversation.can_add_members;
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
    createMessage.error ??
    markRead.error ??
    toggleReaction.error;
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

  async function sendMessage() {
    if (createMessage.isPending) return;
    if (!conversationId || (body.trim().length === 0 && images.length === 0))
      return;

    const variables = {
      conversationId,
      body: body.trim(),
      ...(images.length > 0 ? { images } : {}),
    };

    await createMessage.mutateAsync(variables);
    setBody('');
    setImages([]);
  }

  async function loadOlderMessages() {
    if (!conversationId || nextBeforeId === null) return;

    setOlderState((current) => ({
      conversationId,
      messages:
        current.conversationId === conversationId ? current.messages : [],
      hasMore,
      nextBeforeId,
      isLoading: true,
      error: null,
    }));

    try {
      const data = await queryClient.fetchQuery({
        queryKey: ['messages', conversationId, nextBeforeId],
        queryFn: () =>
          getMessages(api, conversationId, { beforeId: nextBeforeId }),
      });

      prepareForOlderMessages();
      setOlderState((current) => ({
        conversationId,
        messages: mergeById(
          data.messages,
          current.conversationId === conversationId ? current.messages : [],
        ),
        hasMore: data.has_more,
        nextBeforeId: data.next_before_id,
        isLoading: false,
        error: null,
      }));
    } catch (loadError) {
      setOlderState((current) => ({
        conversationId,
        messages:
          current.conversationId === conversationId ? current.messages : [],
        hasMore,
        nextBeforeId,
        isLoading: false,
        error: loadError,
      }));
    }
  }

  if (!conversationId) {
    return (
      <div className={shellClass}>
        <div className={contentPaddingClass}>
          <EmptyState
            title="No conversation selected."
            description="Pick a conversation or start a new one."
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
        onToggleAddMembers={() =>
          setAddMembersConversationId((current) =>
            activeConversation && current === activeConversation.id
              ? null
              : (activeConversation?.id ?? null),
          )
        }
      />

      {error && (
        <div className={contentPaddingClass}>
          <ErrorState error={error} />
        </div>
      )}

      {!error && (conversation.isLoading || latestMessages.isLoading) && (
        <div className={loadingClass}>Loading conversation...</div>
      )}

      {!error && activeConversation && (
        <>
          <ConversationMessagesList
            messages={messages}
            hasMore={hasMore}
            isLoadingMessages={latestMessages.isLoading}
            isLoadingOlder={activeOlderState?.isLoading ?? false}
            nextBeforeId={nextBeforeId}
            messagesRef={messagesRef}
            onScroll={handleMessagesScroll}
            onMediaLoad={handleMediaLoad}
            onLoadOlder={() => void loadOlderMessages()}
            conversationKind={activeConversation.kind}
            conversationId={conversationId}
            onToggleHeart={(messageId) =>
              toggleReaction.mutate({ conversationId, messageId })
            }
            reactionPending={toggleReaction.isPending}
          />

          {canAddMembers && showAddMembers && (
            <div className={addMembersWrapperClass}>
              <AddMembersPanel
                conversation={activeConversation}
                onAdded={() => setAddMembersConversationId(null)}
                onCancel={() => setAddMembersConversationId(null)}
              />
            </div>
          )}

          <MessageComposer
            body={body}
            images={images}
            isPending={createMessage.isPending}
            onBodyChange={setBody}
            onImagesChange={setImages}
            onSubmit={() => void sendMessage()}
          />
        </>
      )}
    </div>
  );
}

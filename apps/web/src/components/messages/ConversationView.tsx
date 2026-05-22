import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { getMessages, type Message } from '@forum/shared';
import { useQueryClient } from '@tanstack/react-query';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { Button } from '../../ui/primitives/button/Button';
import { Textarea } from '../../ui/primitives/textarea/Textarea';
import { useConversation } from '../../hooks/queries/messages/useConversation';
import { useMessages } from '../../hooks/queries/messages/useMessages';
import { useCreateMessage } from '../../hooks/queries/messages/useCreateMessage';
import { useMarkConversationRead } from '../../hooks/queries/messages/useMarkConversationRead';
import { useToggleMessageReaction } from '../../hooks/queries/messages/useToggleMessageReaction';
import { useConversationSocket } from '../../hooks/ui/messages/useConversationSocket';
import { useConversationScroll } from '../../hooks/ui/messages/useConversationScroll';
import { conversationDisplayTitle } from '../../utils/messages/conversationDisplayTitle';
import { MessageItem } from './MessageItem';
import { AddMembersPanel } from './AddMembersPanel';
import { api } from '../../app/api';

type Props = {
  conversationId: number | null;
  currentUserId: number | null;
};

const shellClass =
  'flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950';
const headerClass =
  'shrink-0 border-b border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950';
const headerRowClass = 'flex items-start justify-between gap-3';
const headerActionClass = 'shrink-0';
const titleClass = 'text-lg font-semibold text-zinc-950 dark:text-zinc-50';
const subtitleClass = 'mt-1 text-sm text-zinc-500 dark:text-zinc-400';
const messagesClass = 'min-h-0 flex-1 space-y-4 overflow-y-auto p-4';
const composerClass =
  'shrink-0 border-t border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950';
const formClass = 'flex items-end gap-3';
const loadOlderClass = 'flex justify-center';
const composerTextareaClass = 'max-h-32 min-h-11 resize-none';

export function ConversationView({ conversationId, currentUserId }: Props) {
  const queryClient = useQueryClient();
  const [body, setBody] = useState('');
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

  const conversation = useConversation(conversationId);
  const latestMessages = useMessages(conversationId, null);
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
      mergeMessages(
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
  const { messagesRef, handleMessagesScroll, prepareForOlderMessages } =
    useConversationScroll({ conversationId, messages });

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
    if (!conversationId || body.trim().length === 0) return;

    await createMessage.mutateAsync({
      conversationId,
      body: body.trim(),
    });
    setBody('');
  }

  async function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await sendMessage();
  }

  function handleComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Enter' || event.shiftKey) return;

    event.preventDefault();
    void sendMessage();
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
        messages: mergeMessages(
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
        <div className="p-4">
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
      <div className={headerClass}>
        <div className={headerRowClass}>
          <div>
            <h1 className={titleClass}>
              {activeConversation
                ? conversationDisplayTitle(activeConversation, currentUserId)
                : 'Messages'}
            </h1>
            {activeConversation && (
              <p className={subtitleClass}>
                {activeConversation.kind === 'room'
                  ? `${activeConversation.participants.length} people`
                  : 'Direct conversation'}
              </p>
            )}
          </div>

          {canAddMembers && (
            <Button
              variant="secondary"
              size="sm"
              className={headerActionClass}
              onClick={() =>
                setAddMembersConversationId((current) =>
                  current === activeConversation.id
                    ? null
                    : activeConversation.id,
                )
              }
            >
              Add members
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4">
          <ErrorState error={error} />
        </div>
      )}

      {!error && (conversation.isLoading || latestMessages.isLoading) && (
        <div className="p-4 text-sm text-zinc-500 dark:text-zinc-400">
          Loading conversation...
        </div>
      )}

      {!error && activeConversation && (
        <>
          <div
            ref={messagesRef}
            className={messagesClass}
            role="log"
            aria-label="Messages"
            aria-live="polite"
            onScroll={handleMessagesScroll}
          >
            {hasMore && (
              <div className={loadOlderClass}>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => void loadOlderMessages()}
                  disabled={
                    activeOlderState?.isLoading || nextBeforeId === null
                  }
                >
                  {activeOlderState?.isLoading ? 'Loading...' : 'Load older'}
                </Button>
              </div>
            )}

            {messages.length === 0 && !latestMessages.isLoading && (
              <EmptyState title="No messages yet." />
            )}

            {messages.map((message) => (
              <MessageItem
                key={message.id}
                conversationKind={activeConversation.kind}
                message={message}
                onToggleHeart={(messageId) =>
                  toggleReaction.mutate({ conversationId, messageId })
                }
                reactionPending={toggleReaction.isPending}
              />
            ))}
          </div>

          {canAddMembers && showAddMembers && (
            <div className="shrink-0 p-4 pt-0">
              <AddMembersPanel
                conversation={activeConversation}
                onAdded={() => setAddMembersConversationId(null)}
                onCancel={() => setAddMembersConversationId(null)}
              />
            </div>
          )}

          <div className={composerClass}>
            <form
              className={formClass}
              onSubmit={(event) => void submitMessage(event)}
            >
              <Textarea
                value={body}
                onChange={(event) => setBody(event.target.value)}
                onKeyDown={handleComposerKeyDown}
                placeholder="Write a message"
                rows={2}
                maxLength={5000}
                disabled={createMessage.isPending}
                className={composerTextareaClass}
              />
              <Button
                type="submit"
                disabled={createMessage.isPending || body.trim().length === 0}
              >
                {createMessage.isPending ? 'Sending...' : 'Send'}
              </Button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}

type OlderMessagesState = {
  conversationId: number | null;
  messages: Message[];
  hasMore: boolean | null;
  nextBeforeId: number | null;
  isLoading: boolean;
  error: unknown;
};

function mergeMessages(left: Message[], right: Message[]) {
  const messagesById = new Map<number, Message>();

  [...left, ...right].forEach((message) => {
    messagesById.set(message.id, message);
  });

  return [...messagesById.values()].sort(
    (first, second) => first.id - second.id,
  );
}

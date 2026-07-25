import type { RefObject } from 'react';
import type { ConversationKind, Message } from '@forum/shared';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Button } from '../../ui/primitives/button/Button';
import { useToggleMessageReaction } from '../../hooks/queries/messages/useToggleMessageReaction';
import { MessageItem } from './MessageItem';
import {
  messagesClass,
  loadOlderClass,
} from '../../styles/messages/ConversationMessagesList';

type Props = {
  messages: Message[];
  hasMore: boolean;
  isLoadingMessages: boolean;
  isLoadingOlder: boolean;
  nextBeforeId: number | null;
  messagesRef: RefObject<HTMLDivElement | null>;
  onScroll: () => void;
  onMediaLoad?: () => void;
  onLoadOlder: () => void;
  conversationKind: ConversationKind;
  conversationId: number;
};

export function ConversationMessagesList({
  messages,
  hasMore,
  isLoadingMessages,
  isLoadingOlder,
  nextBeforeId,
  messagesRef,
  onScroll,
  onMediaLoad,
  onLoadOlder,
  conversationKind,
  conversationId,
}: Props) {
  const toggleReaction = useToggleMessageReaction();

  function toggleMessageHeart(messageId: number) {
    toggleReaction.mutate({ conversationId, messageId });
  }

  return (
    <div
      ref={messagesRef}
      className={messagesClass}
      role="log"
      aria-label="Messages"
      aria-live="polite"
      data-conversation-id={conversationId}
      onScroll={onScroll}
    >
      {hasMore && (
        <div className={loadOlderClass}>
          <Button
            variant="secondary"
            size="sm"
            onClick={onLoadOlder}
            disabled={isLoadingOlder || nextBeforeId === null}
          >
            {isLoadingOlder ? 'Loading...' : 'Load older'}
          </Button>
        </div>
      )}

      {messages.length === 0 && !isLoadingMessages && (
        <EmptyState title="No messages yet." />
      )}

      {messages.map((message) => (
        <MessageItem
          key={message.id}
          conversationKind={conversationKind}
          message={message}
          onMediaLoad={onMediaLoad}
          onToggleHeart={toggleMessageHeart}
          reactionPending={toggleReaction.isPending}
        />
      ))}

      {toggleReaction.error && <ErrorState error={toggleReaction.error} />}
    </div>
  );
}

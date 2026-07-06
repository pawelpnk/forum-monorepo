import type { RefObject } from 'react';
import type { ConversationKind, Message } from '@forum/shared';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { Button } from '../../ui/primitives/button/Button';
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
  onToggleHeart: (messageId: number) => void;
  reactionPending: boolean;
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
  onToggleHeart,
  reactionPending,
}: Props) {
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
          onToggleHeart={onToggleHeart}
          reactionPending={reactionPending}
        />
      ))}
    </div>
  );
}

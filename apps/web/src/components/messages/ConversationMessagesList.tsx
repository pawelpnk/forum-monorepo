import type { RefObject } from 'react';
import type { ConversationKind, Message } from '@forum/shared';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { Button } from '../../ui/primitives/button/Button';
import { MessageItem } from './MessageItem';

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

const messagesClass =
  'min-h-0 flex-1 space-y-3 overflow-y-auto p-3 sm:space-y-4 sm:p-4';
const loadOlderClass = 'flex justify-center';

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

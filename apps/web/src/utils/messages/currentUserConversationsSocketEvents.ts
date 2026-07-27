import type { Conversation } from '@forum/shared';

const CURRENT_USER_CONVERSATIONS_CHANNEL = 'CurrentUserConversationsChannel';

export type ConversationUpdatedEvent = {
  event: 'conversation_updated';
  conversation_id: number;
  conversation: Conversation;
};

type CableEnvelope = {
  message?: ConversationUpdatedEvent;
};

export function currentUserConversationsCableIdentifier() {
  return JSON.stringify({
    channel: CURRENT_USER_CONVERSATIONS_CHANNEL,
  });
}

export function parseCurrentUserConversationsCableEnvelope(
  data: string,
): CableEnvelope | null {
  try {
    const parsed = JSON.parse(data) as unknown;
    if (!isRecord(parsed)) return null;

    const message = parsed.message;

    return {
      message: isConversationUpdatedEvent(message) ? message : undefined,
    };
  } catch {
    return null;
  }
}

function isConversationUpdatedEvent(
  value: unknown,
): value is ConversationUpdatedEvent {
  return (
    isRecord(value) &&
    value.event === 'conversation_updated' &&
    isRecord(value.conversation)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

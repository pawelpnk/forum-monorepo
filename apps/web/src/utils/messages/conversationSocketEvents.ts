import type { Conversation, Message } from '@forum/shared';

export type MessageCreatedEvent = {
  event: 'message_created';
  conversation_id: number;
  message: Message;
};

export type MessageReadEvent = {
  event: 'message_read';
  conversation_id: number;
  user_id: number;
  last_read_message_id: number;
};

export type MessageReactedEvent = {
  event: 'message_reacted';
  conversation_id: number;
  message_id: number;
  heart_count: number;
  hearted_user_ids: number[];
};

export type ConversationUpdatedEvent = {
  event: 'conversation_updated';
  conversation_id: number;
  conversation: Conversation;
};

export type ConversationSocketEvent =
  | MessageCreatedEvent
  | MessageReadEvent
  | MessageReactedEvent
  | ConversationUpdatedEvent;

export type CableEnvelope = {
  type?: string;
  message?: ConversationSocketEvent;
};

const CONVERSATION_CHANNEL = 'ConversationChannel';

export function conversationCableIdentifier(conversationId: number) {
  return JSON.stringify({
    channel: CONVERSATION_CHANNEL,
    conversation_id: conversationId,
  });
}

export function parseCableEnvelope(data: string): CableEnvelope | null {
  try {
    const parsed = JSON.parse(data) as unknown;
    if (!isRecord(parsed)) return null;

    const message = parsed.message;
    return {
      type: typeof parsed.type === 'string' ? parsed.type : undefined,
      message: isConversationSocketEvent(message) ? message : undefined,
    };
  } catch {
    return null;
  }
}

export function isConversationSocketEvent(
  value: unknown,
): value is ConversationSocketEvent {
  if (!isRecord(value) || typeof value.event !== 'string') return false;

  return [
    'message_created',
    'message_read',
    'message_reacted',
    'conversation_updated',
  ].includes(value.event);
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

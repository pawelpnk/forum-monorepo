import { describe, expect, it } from 'vitest';
import { conversation } from '../../hooks/queries/messages/messageHookTestFixtures';
import {
  conversationCableIdentifier,
  parseCableEnvelope,
} from './conversationSocketEvents';

describe('conversationSocketEvents', () => {
  it('builds a conversation channel identifier', () => {
    expect(JSON.parse(conversationCableIdentifier(3))).toEqual({
      channel: 'ConversationChannel',
      conversation_id: 3,
    });
  });

  it('parses a valid JSON envelope', () => {
    const envelope = parseCableEnvelope(
      JSON.stringify({
        type: 'confirm_subscription',
        message: {
          event: 'message_read',
          conversation_id: 3,
          user_id: 2,
          last_read_message_id: 10,
        },
      }),
    );

    expect(envelope).toEqual({
      type: 'confirm_subscription',
      message: {
        event: 'message_read',
        conversation_id: 3,
        user_id: 2,
        last_read_message_id: 10,
      },
    });
  });

  it('returns null for invalid JSON', () => {
    expect(parseCableEnvelope('not json')).toBeNull();
  });

  it('returns null for non-object payloads', () => {
    expect(parseCableEnvelope('null')).toBeNull();
  });

  it('ignores unsupported events', () => {
    const envelope = parseCableEnvelope(
      JSON.stringify({
        message: {
          event: 'unsupported',
          conversation_id: 3,
        },
      }),
    );

    expect(envelope?.message).toBeUndefined();
  });

  it('accepts conversation_updated events', () => {
    const envelope = parseCableEnvelope(
      JSON.stringify({
        message: {
          event: 'conversation_updated',
          conversation_id: conversation.id,
          conversation,
        },
      }),
    );

    expect(envelope?.message).toEqual({
      event: 'conversation_updated',
      conversation_id: conversation.id,
      conversation,
    });
  });
});

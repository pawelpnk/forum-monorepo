import { describe, expect, it } from 'vitest';
import { conversation } from '../../hooks/queries/messages/messageHookTestFixtures';
import {
  currentUserConversationsCableIdentifier,
  parseCurrentUserConversationsCableEnvelope,
} from './currentUserConversationsSocketEvents';

describe('currentUserConversationsSocketEvents', () => {
  it('builds the current user conversations channel identifier', () => {
    expect(JSON.parse(currentUserConversationsCableIdentifier())).toEqual({
      channel: 'CurrentUserConversationsChannel',
    });
  });

  it('parses valid conversation_updated envelopes', () => {
    const envelope = parseCurrentUserConversationsCableEnvelope(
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

  it('returns null for invalid JSON', () => {
    expect(parseCurrentUserConversationsCableEnvelope('not json')).toBeNull();
  });

  it('returns null for non-object payloads', () => {
    expect(parseCurrentUserConversationsCableEnvelope('null')).toBeNull();
  });

  it('ignores unsupported events', () => {
    const envelope = parseCurrentUserConversationsCableEnvelope(
      JSON.stringify({
        message: {
          event: 'message_created',
          conversation_id: conversation.id,
          conversation,
        },
      }),
    );

    expect(envelope?.message).toBeUndefined();
  });
});

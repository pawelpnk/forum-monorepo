import { describe, expect, it } from 'vitest';
import {
  SUBSCRIBE_COMMAND,
  UNSUBSCRIBE_COMMAND,
  actionCableCommand,
  actionCableUrl,
} from './actionCable';

describe('actionCable', () => {
  it('builds a websocket URL with the access token', () => {
    window.history.pushState({}, '', '/messages');
    const url = new URL(actionCableUrl('token-123'));

    expect(url.pathname).toBe('/api/cable');
    expect(url.searchParams.get('token')).toBe('token-123');
  });

  it('uses the websocket protocol for the current page protocol', () => {
    window.history.pushState({}, '', '/messages');
    const url = new URL(actionCableUrl('token-123'));

    expect(url.protocol).toBe(
      window.location.protocol === 'https:' ? 'wss:' : 'ws:',
    );
  });

  it('serializes subscribe and unsubscribe command payloads', () => {
    const identifier = JSON.stringify({ channel: 'ConversationChannel' });

    expect(
      JSON.parse(actionCableCommand(SUBSCRIBE_COMMAND, identifier)),
    ).toEqual({
      command: 'subscribe',
      identifier,
    });
    expect(
      JSON.parse(actionCableCommand(UNSUBSCRIBE_COMMAND, identifier)),
    ).toEqual({
      command: 'unsubscribe',
      identifier,
    });
  });
});

const CABLE_PATH = '/api/cable';
const TOKEN_SEARCH_PARAM = 'token';

export const SUBSCRIBE_COMMAND = 'subscribe';
export const UNSUBSCRIBE_COMMAND = 'unsubscribe';

type CableCommand = typeof SUBSCRIBE_COMMAND | typeof UNSUBSCRIBE_COMMAND;

export function actionCableUrl(accessToken: string) {
  const url = new URL(CABLE_PATH, window.location.href);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  url.searchParams.set(TOKEN_SEARCH_PARAM, accessToken);

  return url.toString();
}

export function actionCableCommand(command: CableCommand, identifier: string) {
  return JSON.stringify({
    command,
    identifier,
  });
}

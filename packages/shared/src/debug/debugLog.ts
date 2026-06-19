export const DEBUG_LOG_EVENT = 'forum:debug-log';

export type DebugLogLevel = 'info' | 'error';

export type DebugLogEntry = {
  timestamp: string;
  level: DebugLogLevel;
  category: string;
  message: string;
  payload?: unknown;
};

export function debugInfo(
  category: string,
  message: string,
  payload?: unknown,
) {
  debugLog('info', category, message, payload);
}

export function debugError(
  category: string,
  message: string,
  payload?: unknown,
) {
  debugLog('error', category, message, payload);
}

function debugLog(
  level: DebugLogLevel,
  category: string,
  message: string,
  payload?: unknown,
) {
  const entry: DebugLogEntry = {
    timestamp: new Date().toISOString(),
    level,
    category,
    message,
    payload: serializeDebugPayload(payload),
  };
  const consoleArgs = payload === undefined ? [] : [payload];

  if (level === 'error') {
    console.error(`[debug:${category}] ${message}`, ...consoleArgs);
  } else {
    console.info(`[debug:${category}] ${message}`, ...consoleArgs);
  }

  if (typeof window === 'undefined' || typeof CustomEvent === 'undefined') {
    return;
  }

  window.dispatchEvent(new CustomEvent(DEBUG_LOG_EVENT, { detail: entry }));
}

function serializeDebugPayload(payload: unknown): unknown {
  if (payload === undefined) return undefined;

  try {
    const seen = new WeakSet<object>();
    const json = JSON.stringify(payload, (_key, value: unknown) => {
      if (value instanceof Error) return serializeError(value);
      if (typeof value === 'bigint') return value.toString();
      if (typeof value === 'function') return `[Function ${value.name}]`;
      if (typeof value !== 'object' || value === null) return value;

      if (seen.has(value)) return '[Circular]';
      seen.add(value);

      return value;
    });

    return json === undefined ? String(payload) : JSON.parse(json);
  } catch (error) {
    return {
      serialization_error: error instanceof Error ? error.message : String(error),
      value: String(payload),
    };
  }
}

function serializeError(error: Error) {
  return {
    name: error.name,
    message: error.message,
    stack: error.stack,
    ...Object.fromEntries(Object.entries(error)),
  };
}

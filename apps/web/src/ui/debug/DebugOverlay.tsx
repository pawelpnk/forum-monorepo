import { useEffect, useState } from 'react';
import { DEBUG_LOG_EVENT, type DebugLogEntry } from '@forum/shared';

type OverlayLogEntry = DebugLogEntry & {
  id: number;
};

const maxEntries = 30;
let nextEntryId = 1;

const overlayClass =
  'fixed inset-x-0 bottom-0 z-50 max-h-[45vh] overflow-auto border-t border-zinc-700 bg-zinc-950/95 p-3 font-mono text-xs text-zinc-100 shadow-2xl';
const headingClass = 'mb-2 text-[11px] font-semibold uppercase text-zinc-300';
const listClass = 'space-y-2';
const entryClass = 'border-b border-zinc-800 pb-2 last:border-b-0';
const metaClass = 'flex flex-wrap gap-2 text-zinc-400';
const categoryClass = 'font-semibold text-sky-300';
const errorCategoryClass = 'font-semibold text-red-300';
const messageClass = 'mt-1 text-zinc-100';
const payloadClass =
  'mt-1 whitespace-pre-wrap break-words rounded bg-zinc-900 p-2 text-zinc-300';

export function DebugOverlay() {
  const [enabled] = useState(() => debugOverlayEnabled());
  const [entries, setEntries] = useState<OverlayLogEntry[]>([]);

  useEffect(() => {
    if (!enabled) return undefined;

    function handleDebugLog(event: Event) {
      const detail = (event as CustomEvent<DebugLogEntry>).detail;
      const id = nextEntryId;

      nextEntryId += 1;

      setEntries((currentEntries) =>
        [
          ...currentEntries,
          {
            ...detail,
            id,
          },
        ].slice(-maxEntries),
      );
    }

    window.addEventListener(DEBUG_LOG_EVENT, handleDebugLog);

    return () => {
      window.removeEventListener(DEBUG_LOG_EVENT, handleDebugLog);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <aside className={overlayClass} aria-label="Debug log overlay">
      <div className={headingClass}>Debug log</div>
      <ol className={listClass}>
        {entries.map((entry) => (
          <li key={entry.id} className={entryClass}>
            <div className={metaClass}>
              <span>{entry.timestamp}</span>
              <span
                className={
                  entry.level === 'error'
                    ? errorCategoryClass
                    : categoryClass
                }
              >
                {entry.category}
              </span>
              <span>{entry.level}</span>
            </div>
            <div className={messageClass}>{entry.message}</div>
            {entry.payload !== undefined && (
              <pre className={payloadClass}>
                {JSON.stringify(entry.payload, null, 2)}
              </pre>
            )}
          </li>
        ))}
      </ol>
    </aside>
  );
}

function debugOverlayEnabled() {
  if (typeof window === 'undefined') return false;

  return new URLSearchParams(window.location.search).get('debug') === '1';
}

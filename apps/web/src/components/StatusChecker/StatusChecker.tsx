import { useEffect, useState } from 'react';

type StatusData = { ok: boolean };
type State =
  | { kind: 'loading' }
  | { kind: 'success'; data: StatusData }
  | { kind: 'error'; message: string };

export function StatusChecker() {
  const [state, setState] = useState<State>({ kind: 'loading' });

  useEffect(() => {
    fetch('/api/status')
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return (await r.json()) as StatusData;
      })
      .then((data) => setState({ kind: 'success', data }))
      .catch((e) => setState({ kind: 'error', message: String(e) }));
  }, []);

  if (state.kind === 'loading') return <p aria-label="status">Loading…</p>;
  if (state.kind === 'error') return <p aria-label="status">Error</p>;

  return <p aria-label="status">{state.data.ok ? 'OK' : 'Not OK'}</p>;
}

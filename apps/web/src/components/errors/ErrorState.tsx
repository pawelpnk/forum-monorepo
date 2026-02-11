import { toUiError } from '../../helpers/errors';

type Props = {
  error: unknown;
};

export function ErrorState({ error }: Props) {
  const ui = toUiError(error);

  return (
    <div style={{ padding: 16 }}>
      <h2>{ui.title}</h2>
      <div>{ui.message}</div>

      {ui.code && (
        <div style={{ marginTop: 8, opacity: 0.7 }}>
          code: <code>{ui.code}</code>
        </div>
      )}

      {import.meta.env.DEV && (
        <pre style={{ marginTop: 12 }}>
          {JSON.stringify(ui.details ?? null, null, 2)}
        </pre>
      )}
    </div>
  );
}

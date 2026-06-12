import { toUiError } from '../../helpers/errors';

type Props = {
  error: unknown;
};

const containerClass = `rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-900
  dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-200`;

const titleClass = 'text-base font-semibold';

const messageClass = 'mt-1 text-sm text-rose-800 dark:text-rose-300';

const codeClass = 'mt-3 text-xs text-rose-700 dark:text-rose-400';

const codeInnerClass =
  'rounded bg-rose-100 px-1.5 py-0.5 font-mono text-[11px] dark:bg-rose-900/40';

const detailsClass = `mt-4 overflow-auto rounded-xl border border-rose-200 bg-rose-100 p-3 text-xs
  text-rose-800 dark:border-rose-900/40 dark:bg-rose-900/30 dark:text-rose-300`;

export function ErrorState({ error }: Props) {
  const ui = toUiError(error);

  if (!import.meta.env.DEV) {
    return (
      <div className={containerClass}>
        <div className={messageClass}>{ui.message}</div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <h2 className={titleClass}>{ui.title}</h2>

      <div className={messageClass}>{ui.message}</div>

      {ui.code && (
        <div className={codeClass}>
          code: <code className={codeInnerClass}>{ui.code}</code>
        </div>
      )}

      <pre className={detailsClass}>
        {JSON.stringify(ui.details ?? null, null, 2)}
      </pre>
    </div>
  );
}

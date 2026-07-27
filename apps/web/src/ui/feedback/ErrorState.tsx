import { toUiError } from '../../helpers/errors';
import {
  containerClass,
  titleClass,
  messageClass,
  codeClass,
  codeInnerClass,
  detailsClass,
} from '../../styles/ui/feedback/ErrorState';

type Props = {
  error: unknown;
};

const ERROR_CODE_LABEL = 'code:';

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
          {ERROR_CODE_LABEL} <code className={codeInnerClass}>{ui.code}</code>
        </div>
      )}

      <pre className={detailsClass}>
        {JSON.stringify(ui.details ?? null, null, 2)}
      </pre>
    </div>
  );
}

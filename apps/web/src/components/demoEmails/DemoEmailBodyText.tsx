import { getDemoEmailDownloadUrl } from '../../utils/demoEmails/getDemoEmailDownloadUrl';

const bodyClass =
  'max-w-full space-y-1 rounded-lg border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-800 [overflow-wrap:anywhere] break-words dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200';
const downloadLinkClass =
  'font-medium text-blue-600 underline-offset-2 hover:underline dark:text-blue-400';

type DemoEmailBodyTextProps = {
  body: string;
};

export function DemoEmailBodyText({ body }: DemoEmailBodyTextProps) {
  return (
    <div className={bodyClass}>
      {body.split('\n').map((line, index) => (
        <p key={`${line}-${index}`}>{renderBodyLine(line)}</p>
      ))}
    </div>
  );
}

function renderBodyLine(line: string) {
  const downloadUrl = getDemoEmailDownloadUrl(line);

  if (!downloadUrl) return line;

  return (
    <>
      Download:{' '}
      <a
        href={downloadUrl}
        className={downloadLinkClass}
        target="_blank"
        rel="noreferrer"
      >
        Download package
      </a>
    </>
  );
}

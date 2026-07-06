import { getDemoEmailDownloadUrl } from '../../utils/demoEmails/getDemoEmailDownloadUrl';
import {
  bodyClass,
  downloadLinkClass,
} from '../../styles/demoEmails/DemoEmailBodyText';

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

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
      {body.split('\n').map((line, index) => {
        const downloadUrl = getDemoEmailDownloadUrl(line);
        const key = `${line}-${index}`;

        if (downloadUrl) {
          return (
            <p key={key}>
              Download:{' '}
              <a
                href={downloadUrl}
                className={downloadLinkClass}
                target="_blank"
                rel="noreferrer"
              >
                Download package
              </a>
            </p>
          );
        }

        return <p key={key}>{line}</p>;
      })}
    </div>
  );
}

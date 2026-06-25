import type { FilePackage, FilePackageStatus } from '@forum/shared';
import type { MouseEvent } from 'react';
import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';
import { formatTimestamp } from '../../helpers/formatTimestamp';
import { joinClasses } from '../../helpers/joinClasses';

type FilePackageCardProps = {
  filePackage: FilePackage;
  copiedPackageId: number | null;
  deletePending: boolean;
  togglePending: boolean;
  onCopyLink: (filePackage: FilePackage, downloadUrl: string) => void;
  onDelete: (filePackage: FilePackage) => void;
  onDownload: (
    event: MouseEvent<HTMLAnchorElement>,
    filePackage: FilePackage,
    downloadUrl: string,
  ) => void;
  onToggleVisibility: (filePackage: FilePackage) => void;
};

const cardClass = 'p-5';
const errorClass = 'text-sm text-rose-600 dark:text-rose-400';
const packageHeaderClass = 'flex flex-wrap items-start justify-between gap-3';
const packageNameClass =
  'text-base font-semibold text-zinc-950 dark:text-zinc-50';
const metadataGridClass =
  'mt-4 grid gap-3 text-sm text-zinc-600 dark:text-zinc-400 sm:grid-cols-2 lg:grid-cols-4';
const metadataLabelClass = 'text-xs uppercase text-zinc-500 dark:text-zinc-500';
const actionsClass = 'mt-4 flex flex-wrap gap-2';
const downloadLinkClass =
  'inline-flex items-center justify-center rounded-xl bg-zinc-950 px-3 py-2 text-sm font-medium text-zinc-100 transition hover:bg-black dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white';
const statusBadgeBaseClass =
  'inline-flex rounded-full px-2.5 py-1 text-xs font-medium';
const statusClasses: Record<FilePackageStatus, string> = {
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200',
  processing: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200',
  ready:
    'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
  failed: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200',
};
const visibilityBadgeClass =
  'inline-flex rounded-full bg-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200';
const copiedTextClass =
  'self-center text-sm font-medium text-emerald-700 dark:text-emerald-300';

export function FilePackageCard({
  filePackage,
  copiedPackageId,
  deletePending,
  togglePending,
  onCopyLink,
  onDelete,
  onDownload,
  onToggleVisibility,
}: FilePackageCardProps) {
  const downloadUrl = filePackage.download_url;

  return (
    <Card className={cardClass}>
      <div className={packageHeaderClass}>
        <div>
          <h2 className={packageNameClass}>{filePackage.name}</h2>
          {filePackage.failure_message && (
            <p className={errorClass}>{filePackage.failure_message}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <span
            className={joinClasses(
              statusBadgeBaseClass,
              statusClasses[filePackage.status],
            )}
          >
            {filePackage.status}
          </span>
          <span className={visibilityBadgeClass}>
            {filePackage.public_access ? 'Public' : 'Private'}
          </span>
        </div>
      </div>

      <dl className={metadataGridClass}>
        <div>
          <dt className={metadataLabelClass}>Created</dt>
          <dd>{formatTimestamp(filePackage.created_at)}</dd>
        </div>
        <div>
          <dt className={metadataLabelClass}>Downloads</dt>
          <dd>{filePackage.download_count}</dd>
        </div>
        <div>
          <dt className={metadataLabelClass}>Last downloaded</dt>
          <dd>
            {filePackage.last_downloaded_at
              ? formatTimestamp(filePackage.last_downloaded_at)
              : 'Never'}
          </dd>
        </div>
        <div>
          <dt className={metadataLabelClass}>Archive</dt>
          <dd>{filePackage.zip_filename}</dd>
        </div>
      </dl>

      <div className={actionsClass}>
        {filePackage.status === 'ready' && (
          <a
            href={downloadUrl}
            download={filePackage.zip_filename}
            className={downloadLinkClass}
            onClick={(event) => onDownload(event, filePackage, downloadUrl)}
          >
            Download
          </a>
        )}

        {filePackage.status === 'ready' &&
          filePackage.public_access &&
          filePackage.download_url && (
            <>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => onCopyLink(filePackage, downloadUrl)}
              >
                Copy link
              </Button>
              {copiedPackageId === filePackage.id && (
                <span className={copiedTextClass}>Copied!</span>
              )}
            </>
          )}

        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={togglePending}
          onClick={() => onToggleVisibility(filePackage)}
        >
          {filePackage.public_access ? 'Make private' : 'Make public'}
        </Button>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={deletePending}
          onClick={() => onDelete(filePackage)}
        >
          Delete
        </Button>
      </div>
    </Card>
  );
}

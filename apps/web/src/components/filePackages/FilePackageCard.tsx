import type { FilePackage } from '@forum/shared';
import type { MouseEvent } from 'react';
import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';
import { formatTimestamp } from '../../helpers/formatTimestamp';
import { joinClasses } from '../../helpers/joinClasses';
import {
  cardClass,
  errorClass,
  packageHeaderClass,
  packageNameClass,
  metadataGridClass,
  metadataLabelClass,
  actionsClass,
  statusBadgesClass,
  downloadLinkClass,
  statusBadgeBaseClass,
  statusClasses,
  visibilityBadgeClass,
  copiedTextClass,
} from '../../styles/filePackages/FilePackageCard';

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
        <div className={statusBadgesClass}>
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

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
  isCopied: boolean;
  deletePending: boolean;
  togglePending: boolean;
  onCopyLink: (downloadUrl: string) => void;
  onDelete: () => void;
  onDownload: (
    event: MouseEvent<HTMLAnchorElement>,
    downloadUrl: string,
  ) => void;
  onToggleVisibility: () => void;
};

export function FilePackageCard({
  filePackage,
  isCopied,
  deletePending,
  togglePending,
  onCopyLink,
  onDelete,
  onDownload,
  onToggleVisibility,
}: FilePackageCardProps) {
  const downloadUrl = filePackage.download_url;
  const isReady = filePackage.status === 'ready';
  const canCopyPublicLink =
    isReady && filePackage.public_access && Boolean(downloadUrl);
  const visibilityLabel = filePackage.public_access ? 'Public' : 'Private';
  const visibilityActionLabel = filePackage.public_access
    ? 'Make private'
    : 'Make public';
  const lastDownloadedLabel = filePackage.last_downloaded_at
    ? formatTimestamp(filePackage.last_downloaded_at)
    : 'Never';

  function downloadCurrentPackage(event: MouseEvent<HTMLAnchorElement>) {
    onDownload(event, downloadUrl);
  }

  function copyCurrentLink() {
    onCopyLink(downloadUrl);
  }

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
          <span className={visibilityBadgeClass}>{visibilityLabel}</span>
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
          <dd>{lastDownloadedLabel}</dd>
        </div>
        <div>
          <dt className={metadataLabelClass}>Archive</dt>
          <dd>{filePackage.zip_filename}</dd>
        </div>
      </dl>

      <div className={actionsClass}>
        {isReady && (
          <a
            href={downloadUrl}
            download={filePackage.zip_filename}
            className={downloadLinkClass}
            onClick={downloadCurrentPackage}
          >
            Download
          </a>
        )}

        {canCopyPublicLink && (
          <>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={copyCurrentLink}
            >
              Copy link
            </Button>
            {isCopied && <span className={copiedTextClass}>Copied!</span>}
          </>
        )}

        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={togglePending}
          onClick={onToggleVisibility}
        >
          {visibilityActionLabel}
        </Button>

        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={deletePending}
          onClick={onDelete}
        >
          Delete
        </Button>
      </div>
    </Card>
  );
}

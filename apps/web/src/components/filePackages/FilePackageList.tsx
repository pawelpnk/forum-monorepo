import type { FilePackage } from '@forum/shared';
import type { MouseEvent } from 'react';
import { useState } from 'react';
import { copyTextToClipboard } from '../../helpers/copyTextToClipboard';
import { useDeleteFilePackage } from '../../hooks/queries/filePackages/useDeleteFilePackage';
import { useFilePackages } from '../../hooks/queries/filePackages/useFilePackages';
import { useToggleFilePackageVisibility } from '../../hooks/queries/filePackages/useToggleFilePackageVisibility';
import { downloadFilePackageArchive } from '../../utils/filePackages/downloadFilePackageArchive';
import { useAuthAccess } from '../../ui/auth/useAuthAccess';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { Card } from '../../ui/primitives/card/Card';
import { FilePackageCard } from './FilePackageCard';
import {
  cardClass,
  helperClass,
  listClass,
} from '../../styles/filePackages/FilePackageList';
import { errorClass } from '../../styles/filePackages/FilePackagesPage';

export function FilePackageList() {
  const { isAuthenticated } = useAuthAccess();
  const [copiedPackageId, setCopiedPackageId] = useState<number | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const filePackages = useFilePackages(isAuthenticated);
  const toggleVisibility = useToggleFilePackageVisibility();
  const deletePackage = useDeleteFilePackage();
  const mutationError = toggleVisibility.error ?? deletePackage.error;

  function togglePackageVisibility(filePackage: FilePackage) {
    toggleVisibility.mutate({
      filePackageId: filePackage.id,
      publicAccess: !filePackage.public_access,
    });
  }

  function deleteFilePackageRecord(filePackage: FilePackage) {
    if (!window.confirm(`Delete ${filePackage.name}?`)) return;

    deletePackage.mutate(filePackage.id);
  }

  async function copyDownloadLink(
    filePackage: FilePackage,
    downloadUrl: string,
  ) {
    try {
      setDownloadError(null);

      await copyTextToClipboard(downloadUrl);

      setCopiedPackageId(filePackage.id);
      window.setTimeout(() => {
        setCopiedPackageId((current) =>
          current === filePackage.id ? null : current,
        );
      }, 2000);
    } catch {
      setDownloadError('Could not copy the download link.');
    }
  }

  async function downloadPackage(
    event: MouseEvent<HTMLAnchorElement>,
    filePackage: FilePackage,
    downloadUrl: string,
  ) {
    event.preventDefault();
    setDownloadError(null);

    try {
      await downloadFilePackageArchive(filePackage, downloadUrl);
    } catch (error) {
      setDownloadError(
        error instanceof Error ? error.message : 'Download failed.',
      );
    }
  }

  const packages = filePackages.data?.file_packages ?? [];
  const hasPackages = packages.length > 0;
  const showEmptyPackages = !filePackages.isLoading && !hasPackages;
  const showPackageList = !filePackages.isLoading && hasPackages;

  return (
    <>
      {mutationError && <ErrorState error={mutationError} />}
      {filePackages.error && <ErrorState error={filePackages.error} />}
      {downloadError && <p className={errorClass}>{downloadError}</p>}

      {filePackages.isLoading && (
        <Card className={cardClass}>
          <p className={helperClass}>Loading packages...</p>
        </Card>
      )}

      {showEmptyPackages && <EmptyState title="No file packages yet" />}

      {showPackageList && (
        <ul className={listClass}>
          {packages.map((filePackage) => {
            function copyCurrentPackageLink(downloadUrl: string) {
              void copyDownloadLink(filePackage, downloadUrl);
            }

            function deleteCurrentPackage() {
              deleteFilePackageRecord(filePackage);
            }

            function downloadCurrentPackage(
              event: MouseEvent<HTMLAnchorElement>,
              downloadUrl: string,
            ) {
              void downloadPackage(event, filePackage, downloadUrl);
            }

            function toggleCurrentPackageVisibility() {
              togglePackageVisibility(filePackage);
            }

            return (
              <li key={filePackage.id}>
                <FilePackageCard
                  deletePending={deletePackage.isPending}
                  filePackage={filePackage}
                  isCopied={copiedPackageId === filePackage.id}
                  togglePending={toggleVisibility.isPending}
                  onCopyLink={copyCurrentPackageLink}
                  onDelete={deleteCurrentPackage}
                  onDownload={downloadCurrentPackage}
                  onToggleVisibility={toggleCurrentPackageVisibility}
                />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

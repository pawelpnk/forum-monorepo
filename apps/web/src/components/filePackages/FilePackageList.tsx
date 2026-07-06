import type { FilePackage } from '@forum/shared';
import type { MouseEvent } from 'react';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { Card } from '../../ui/primitives/card/Card';
import { FilePackageCard } from './FilePackageCard';
import {
  cardClass,
  helperClass,
  listClass,
} from '../../styles/filePackages/FilePackageList';

type FilePackageListProps = {
  copiedPackageId: number | null;
  deletePending: boolean;
  filePackages: FilePackage[];
  isLoading: boolean;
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

export function FilePackageList({
  copiedPackageId,
  deletePending,
  filePackages,
  isLoading,
  togglePending,
  onCopyLink,
  onDelete,
  onDownload,
  onToggleVisibility,
}: FilePackageListProps) {
  if (isLoading) {
    return (
      <Card className={cardClass}>
        <p className={helperClass}>Loading packages...</p>
      </Card>
    );
  }

  if (filePackages.length === 0) {
    return <EmptyState title="No file packages yet" />;
  }

  return (
    <ul className={listClass}>
      {filePackages.map((filePackage) => (
        <li key={filePackage.id}>
          <FilePackageCard
            copiedPackageId={copiedPackageId}
            deletePending={deletePending}
            filePackage={filePackage}
            togglePending={togglePending}
            onCopyLink={onCopyLink}
            onDelete={onDelete}
            onDownload={onDownload}
            onToggleVisibility={onToggleVisibility}
          />
        </li>
      ))}
    </ul>
  );
}

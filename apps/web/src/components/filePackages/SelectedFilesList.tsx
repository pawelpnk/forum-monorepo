import { Button } from '../../ui/primitives/button/Button';
import { formatBytes } from '../../helpers/formatBytes';
import { fileKey } from '../../utils/filePackages/fileKey';
import {
  selectedFilesClass,
  selectedFileClass,
} from '../../styles/filePackages/SelectedFilesList';

type SelectedFilesListProps = {
  files: File[];
  isPending: boolean;
  onRemoveFile: (file: File) => void;
};

export function SelectedFilesList({
  files,
  isPending,
  onRemoveFile,
}: SelectedFilesListProps) {
  return (
    <ul className={selectedFilesClass}>
      {files.map((file) => (
        <li key={fileKey(file)} className={selectedFileClass}>
          <span>
            {file.name} - {formatBytes(file.size)}
          </span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={isPending}
            onClick={() => onRemoveFile(file)}
          >
            Remove
          </Button>
        </li>
      ))}
    </ul>
  );
}

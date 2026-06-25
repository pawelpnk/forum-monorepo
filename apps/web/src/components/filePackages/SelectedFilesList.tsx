import { Button } from '../../ui/primitives/button/Button';
import { formatBytes } from '../../helpers/formatBytes';
import { fileKey } from '../../utils/filePackages/fileKey';

type SelectedFilesListProps = {
  files: File[];
  isPending: boolean;
  onRemoveFile: (file: File) => void;
};

const selectedFilesClass =
  'space-y-2 rounded-lg bg-zinc-50 p-3 dark:bg-zinc-950';
const selectedFileClass =
  'flex items-center justify-between gap-3 text-sm text-zinc-700 dark:text-zinc-300';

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

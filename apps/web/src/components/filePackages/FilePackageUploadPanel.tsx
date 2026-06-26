import { type ChangeEvent, type FormEvent } from 'react';
import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';
import { Input } from '../../ui/primitives/input/Input';
import { formatBytes } from '../../helpers/formatBytes';
import type { FilePackageUploadFormErrors } from '../../utils/filePackages/validateFilePackageUploadForm';
import { SelectedFilesList } from './SelectedFilesList';

type FilePackageUploadPanelProps = {
  files: File[];
  formErrors: FilePackageUploadFormErrors;
  isPending: boolean;
  name: string;
  password: string;
  publicAccess: boolean;
  totalSelectedSize: number;
  onFilesSelected: (event: ChangeEvent<HTMLInputElement>) => void;
  onNameChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onPublicAccessChange: (value: boolean) => void;
  onRemoveFile: (file: File) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

const cardClass = 'p-5';
const formClass = 'space-y-4';
const fieldClass = 'space-y-1.5';
const labelClass = 'block text-sm font-medium text-zinc-800 dark:text-zinc-200';
const helperClass = 'text-xs text-zinc-500 dark:text-zinc-500';
const errorClass = 'text-sm text-rose-600 dark:text-rose-400';
const fileInputClass =
  'block w-full cursor-pointer text-sm text-zinc-700 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-zinc-950 file:px-3 file:py-2 file:text-sm file:font-medium file:text-zinc-100 dark:text-zinc-300 dark:file:bg-zinc-100 dark:file:text-zinc-950';
const footerClass = 'flex flex-wrap items-center justify-between gap-3';
const checkboxLabelClass =
  'flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300';

export function FilePackageUploadPanel({
  files,
  formErrors,
  isPending,
  name,
  password,
  publicAccess,
  totalSelectedSize,
  onFilesSelected,
  onNameChange,
  onPasswordChange,
  onPublicAccessChange,
  onRemoveFile,
  onSubmit,
}: FilePackageUploadPanelProps) {
  return (
    <Card className={cardClass}>
      <form className={formClass} onSubmit={onSubmit}>
        <div className={fieldClass}>
          <label htmlFor="file-package-name" className={labelClass}>
            Package name
          </label>
          <Input
            id="file-package-name"
            value={name}
            disabled={isPending}
            onChange={(event) => onNameChange(event.target.value)}
          />
          {formErrors.name && <p className={errorClass}>{formErrors.name}</p>}
        </div>

        <div className={fieldClass}>
          <label htmlFor="file-package-files" className={labelClass}>
            Files
          </label>
          <input
            id="file-package-files"
            type="file"
            multiple
            className={fileInputClass}
            disabled={isPending}
            onChange={onFilesSelected}
          />
          <p className={helperClass}>
            {files.length} selected - {formatBytes(totalSelectedSize)} of 30 MB
          </p>
          {formErrors.files && <p className={errorClass}>{formErrors.files}</p>}
          {files.length > 0 && (
            <SelectedFilesList
              files={files}
              isPending={isPending}
              onRemoveFile={onRemoveFile}
            />
          )}
        </div>

        <div className={fieldClass}>
          <label htmlFor="file-package-password" className={labelClass}>
            Password
          </label>
          <Input
            id="file-package-password"
            type="password"
            value={password}
            disabled={isPending}
            onChange={(event) => onPasswordChange(event.target.value)}
          />
          <p className={helperClass}>
            Leave blank to receive a generated password.
          </p>
        </div>

        <label className={checkboxLabelClass}>
          <input
            type="checkbox"
            checked={publicAccess}
            disabled={isPending}
            onChange={(event) => onPublicAccessChange(event.target.checked)}
          />
          Anyone with the token link can download
        </label>
        {formErrors.public_access && (
          <p className={errorClass}>{formErrors.public_access}</p>
        )}

        <div className={footerClass}>
          <span className={helperClass}>
            {publicAccess ? 'Public token link' : 'Private token link'}
          </span>
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Creating...' : 'Create package'}
          </Button>
        </div>
      </form>
    </Card>
  );
}

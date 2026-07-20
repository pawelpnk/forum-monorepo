import type { CreateFilePackageInput } from '@forum/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import type { ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { useCreateFilePackage } from '../../hooks/queries/filePackages/useCreateFilePackage';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';
import { Input } from '../../ui/primitives/input/Input';
import { formatBytes } from '../../helpers/formatBytes';
import { fileKey } from '../../utils/filePackages/fileKey';
import {
  filePackageUploadSchema,
  type FilePackageUploadFormValues,
} from '../../features/filePackages/schemas';
import { SelectedFilesList } from './SelectedFilesList';
import {
  cardClass,
  formClass,
  fieldClass,
  labelClass,
  helperClass,
  errorClass,
  fileInputClass,
  footerClass,
  checkboxLabelClass,
} from '../../styles/filePackages/FilePackageUploadPanel';

type FilePackageUploadPanelProps = {
  onCreateStart: () => void;
  onCreated: () => void;
};

const defaultUploadFormValues: FilePackageUploadFormValues = {
  name: '',
  files: [],
  password: '',
  public_access: true,
};

export function FilePackageUploadPanel({
  onCreateStart,
  onCreated,
}: FilePackageUploadPanelProps) {
  const createPackage = useCreateFilePackage();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FilePackageUploadFormValues>({
    resolver: zodResolver(filePackageUploadSchema),
    defaultValues: defaultUploadFormValues,
  });
  const files = watch('files');
  const publicAccess = watch('public_access');
  const totalSelectedSize = files.reduce((total, file) => total + file.size, 0);
  const isPending = createPackage.isPending;
  const nameError = errors.name?.message;
  const filesError = errors.files?.message;
  const publicAccessError = errors.public_access?.message;
  const hasSelectedFiles = files.length > 0;
  const publicAccessLabel = publicAccess
    ? 'Public token link'
    : 'Private token link';
  const submitButtonLabel = isPending ? 'Creating...' : 'Create package';

  async function submitForm(values: FilePackageUploadFormValues) {
    onCreateStart();

    const input: CreateFilePackageInput = {
      name: values.name.trim(),
      files: values.files,
      password: values.password.trim() || undefined,
      public_access: values.public_access,
    };

    await createPackage.mutateAsync(input);

    reset();
    onCreated();
  }

  function selectFiles(event: ChangeEvent<HTMLInputElement>) {
    const nextFiles = Array.from(event.currentTarget.files ?? []);
    const filesByKey = new Map(files.map((file) => [fileKey(file), file]));

    nextFiles.forEach((file) => {
      filesByKey.set(fileKey(file), file);
    });

    setValue('files', Array.from(filesByKey.values()), {
      shouldDirty: true,
      shouldValidate: true,
    });
    event.currentTarget.value = '';
  }

  function removeFile(fileToRemove: File) {
    setValue(
      'files',
      files.filter((file) => fileKey(file) !== fileKey(fileToRemove)),
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    );
  }

  return (
    <Card className={cardClass}>
      <form className={formClass} onSubmit={handleSubmit(submitForm)}>
        {createPackage.error && <ErrorState error={createPackage.error} />}

        <div className={fieldClass}>
          <label htmlFor="file-package-name" className={labelClass}>
            Package name
          </label>
          <Input
            id="file-package-name"
            disabled={isPending}
            {...register('name')}
          />
          {nameError && <p className={errorClass}>{nameError}</p>}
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
            onChange={selectFiles}
          />
          <p className={helperClass}>
            {files.length} selected - {formatBytes(totalSelectedSize)} of 30 MB
          </p>
          {filesError && <p className={errorClass}>{filesError}</p>}
          {hasSelectedFiles && (
            <SelectedFilesList
              files={files}
              isPending={isPending}
              onRemoveFile={removeFile}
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
            disabled={isPending}
            {...register('password')}
          />
          <p className={helperClass}>
            Leave blank to receive a generated password.
          </p>
        </div>

        <label className={checkboxLabelClass}>
          <input
            type="checkbox"
            disabled={isPending}
            {...register('public_access')}
          />
          Anyone with the token link can download
        </label>
        {publicAccessError && <p className={errorClass}>{publicAccessError}</p>}

        <div className={footerClass}>
          <span className={helperClass}>{publicAccessLabel}</span>
          <Button type="submit" disabled={isPending}>
            {submitButtonLabel}
          </Button>
        </div>
      </form>
    </Card>
  );
}

import type { CreateFilePackageInput } from '@forum/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import type { ChangeEvent } from 'react';
import { useForm, useWatch } from 'react-hook-form';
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

const PACKAGE_NAME_INPUT_ID = 'file-package-name';
const PACKAGE_FILES_INPUT_ID = 'file-package-files';
const PACKAGE_PASSWORD_INPUT_ID = 'file-package-password';
const PACKAGE_NAME_LABEL = 'Package name';
const FILES_LABEL = 'Files';
const SELECTED_FILES_SUFFIX = 'selected';
const TOTAL_UPLOAD_LIMIT_LABEL = 'of 30 MB';
const PASSWORD_LABEL = 'Password';
const GENERATED_PASSWORD_HELPER =
  'Leave blank to receive a generated password.';
const PUBLIC_ACCESS_LABEL = 'Anyone with the token link can download';
const PUBLIC_TOKEN_LINK_LABEL = 'Public token link';
const PRIVATE_TOKEN_LINK_LABEL = 'Private token link';
const CREATING_PACKAGE_LABEL = 'Creating...';
const CREATE_PACKAGE_LABEL = 'Create package';

export function FilePackageUploadPanel({
  onCreateStart,
  onCreated,
}: FilePackageUploadPanelProps) {
  const createPackage = useCreateFilePackage();
  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FilePackageUploadFormValues>({
    resolver: zodResolver(filePackageUploadSchema),
    defaultValues: defaultUploadFormValues,
  });
  const files = useWatch({
    control,
    name: 'files',
    defaultValue: defaultUploadFormValues.files,
  });
  const publicAccess = useWatch({
    control,
    name: 'public_access',
    defaultValue: defaultUploadFormValues.public_access,
  });
  const totalSelectedSize = files.reduce((total, file) => total + file.size, 0);
  const isPending = createPackage.isPending;
  const nameError = errors.name?.message;
  const filesError = errors.files?.message;
  const publicAccessError = errors.public_access?.message;
  const hasSelectedFiles = files.length > 0;
  const publicAccessLabel = publicAccess
    ? PUBLIC_TOKEN_LINK_LABEL
    : PRIVATE_TOKEN_LINK_LABEL;
  const submitButtonLabel = isPending
    ? CREATING_PACKAGE_LABEL
    : CREATE_PACKAGE_LABEL;
  const selectedFilesSummary = `${files.length} ${SELECTED_FILES_SUFFIX} - ${formatBytes(
    totalSelectedSize,
  )} ${TOTAL_UPLOAD_LIMIT_LABEL}`;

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
          <label htmlFor={PACKAGE_NAME_INPUT_ID} className={labelClass}>
            {PACKAGE_NAME_LABEL}
          </label>
          <Input
            id={PACKAGE_NAME_INPUT_ID}
            disabled={isPending}
            {...register('name')}
          />
          {nameError && <p className={errorClass}>{nameError}</p>}
        </div>

        <div className={fieldClass}>
          <label htmlFor={PACKAGE_FILES_INPUT_ID} className={labelClass}>
            {FILES_LABEL}
          </label>
          <input
            id={PACKAGE_FILES_INPUT_ID}
            type="file"
            multiple
            className={fileInputClass}
            disabled={isPending}
            onChange={selectFiles}
          />
          <p className={helperClass}>{selectedFilesSummary}</p>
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
          <label htmlFor={PACKAGE_PASSWORD_INPUT_ID} className={labelClass}>
            {PASSWORD_LABEL}
          </label>
          <Input
            id={PACKAGE_PASSWORD_INPUT_ID}
            type="password"
            disabled={isPending}
            {...register('password')}
          />
          <p className={helperClass}>{GENERATED_PASSWORD_HELPER}</p>
        </div>

        <label className={checkboxLabelClass}>
          <input
            type="checkbox"
            disabled={isPending}
            {...register('public_access')}
          />
          {PUBLIC_ACCESS_LABEL}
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

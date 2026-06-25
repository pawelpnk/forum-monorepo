import type {
  FilePackage,
  FilePackageStatus,
  CreateFilePackageInput,
} from '@forum/shared';
import {
  type ChangeEvent,
  type FormEvent,
  type MouseEvent,
  useMemo,
  useState,
} from 'react';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
import { useAuth } from '../../ui/auth/useAuth';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Button } from '../../ui/primitives/button/Button';
import { Card } from '../../ui/primitives/card/Card';
import { Input } from '../../ui/primitives/input/Input';
import { joinClasses } from '../../helpers/joinClasses';
import { getAccessToken } from '../../app/auth/authSession';
import { useCreateFilePackage } from '../../hooks/queries/filePackages/useCreateFilePackage';
import { useDeleteFilePackage } from '../../hooks/queries/filePackages/useDeleteFilePackage';
import { useFilePackages } from '../../hooks/queries/filePackages/useFilePackages';
import { useToggleFilePackageVisibility } from '../../hooks/queries/filePackages/useToggleFilePackageVisibility';
import { toAbsoluteDownloadUrl } from '../../utils/filePackages/downloadUrl';

type ActivePanel = 'upload' | 'list';

type FormErrors = Partial<Record<'name' | 'files' | 'public_access', string>>;

const maxTotalSizeBytes = 30 * 1024 * 1024;

const pageClass = 'mx-auto w-full max-w-5xl space-y-6';
const headerClass = 'space-y-2';
const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';
const subtitleClass = 'text-sm text-zinc-600 dark:text-zinc-400';
const tabsClass =
  'inline-flex rounded-lg border border-zinc-300 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-950';
const tabClass =
  'rounded-md px-3 py-2 text-sm font-medium text-zinc-600 transition hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100';
const activeTabClass =
  'bg-zinc-950 text-zinc-100 hover:text-zinc-100 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:text-zinc-950';
const cardClass = 'p-5';
const formClass = 'space-y-4';
const fieldClass = 'space-y-1.5';
const labelClass = 'block text-sm font-medium text-zinc-800 dark:text-zinc-200';
const helperClass = 'text-xs text-zinc-500 dark:text-zinc-500';
const errorClass = 'text-sm text-rose-600 dark:text-rose-400';
const noticeClass =
  'rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200';
const fileInputClass =
  'block w-full cursor-pointer text-sm text-zinc-700 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-zinc-950 file:px-3 file:py-2 file:text-sm file:font-medium file:text-zinc-100 dark:text-zinc-300 dark:file:bg-zinc-100 dark:file:text-zinc-950';
const selectedFilesClass =
  'space-y-2 rounded-lg bg-zinc-50 p-3 dark:bg-zinc-950';
const selectedFileClass =
  'flex items-center justify-between gap-3 text-sm text-zinc-700 dark:text-zinc-300';
const footerClass = 'flex flex-wrap items-center justify-between gap-3';
const checkboxLabelClass =
  'flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300';
const listClass = 'space-y-3';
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

export function FilePackagesPage() {
  return (
    <AuthenticatedOnly>
      <FilePackagesPageContent />
    </AuthenticatedOnly>
  );
}

function FilePackagesPageContent() {
  const { status } = useAuth();
  const [activePanel, setActivePanel] = useState<ActivePanel>('upload');
  const [name, setName] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [password, setPassword] = useState('');
  const [publicAccess, setPublicAccess] = useState(true);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [copiedPackageId, setCopiedPackageId] = useState<number | null>(null);
  const isAuthenticated = status === 'authenticated';
  const filePackages = useFilePackages(isAuthenticated);
  const createPackage = useCreateFilePackage();
  const toggleVisibility = useToggleFilePackageVisibility();
  const deletePackage = useDeleteFilePackage();
  const mutationError =
    createPackage.error ?? toggleVisibility.error ?? deletePackage.error;
  const totalSelectedSize = useMemo(
    () => files.reduce((total, file) => total + file.size, 0),
    [files],
  );

  function validateForm() {
    const errors: FormErrors = {};

    if (name.trim().length === 0) {
      errors.name = 'Name is required.';
    }

    if (files.length === 0) {
      errors.files = 'Select at least one file.';
    } else if (totalSelectedSize > maxTotalSizeBytes) {
      errors.files = 'Selected files must be 30 MB or less in total.';
    }

    if (typeof publicAccess !== 'boolean') {
      errors.public_access = 'Choose public or private access.';
    }

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  }

  function submitPackage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);

    if (!validateForm()) return;

    const input: CreateFilePackageInput = {
      name: name.trim(),
      files,
      password: password.trim() || undefined,
      public_access: publicAccess,
    };

    createPackage.mutate(input, {
      onSuccess: () => {
        setName('');
        setFiles([]);
        setPassword('');
        setPublicAccess(true);
        setFormErrors({});
        setNotice(
          'Your ZIP is being prepared. The password will be sent to your demo mailbox.',
        );
        setActivePanel('list');
      },
    });
  }

  function selectFiles(event: ChangeEvent<HTMLInputElement>) {
    const nextFiles = Array.from(event.currentTarget.files ?? []);

    setFiles((currentFiles) => {
      const filesByKey = new Map(
        currentFiles.map((file) => [fileKey(file), file]),
      );

      nextFiles.forEach((file) => {
        filesByKey.set(fileKey(file), file);
      });

      return Array.from(filesByKey.values());
    });

    event.currentTarget.value = '';
  }

  function removeFile(fileToRemove: File) {
    setFiles((current) =>
      current.filter((file) => fileKey(file) !== fileKey(fileToRemove)),
    );
  }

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
      await navigator.clipboard.writeText(downloadUrl);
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
      await downloadArchive(filePackage, downloadUrl);
    } catch (error) {
      setDownloadError(
        error instanceof Error ? error.message : 'Download failed.',
      );
    }
  }

  return (
    <section className={pageClass}>
      <div className={headerClass}>
        <h1 className={titleClass}>Files</h1>
        <p className={subtitleClass}>
          Create password-protected ZIP packages and manage your downloads.
        </p>
      </div>

      <div className={tabsClass} aria-label="File package sections">
        <button
          type="button"
          className={joinClasses(
            tabClass,
            activePanel === 'upload' ? activeTabClass : '',
          )}
          aria-pressed={activePanel === 'upload'}
          onClick={() => setActivePanel('upload')}
        >
          Upload new package
        </button>
        <button
          type="button"
          className={joinClasses(
            tabClass,
            activePanel === 'list' ? activeTabClass : '',
          )}
          aria-pressed={activePanel === 'list'}
          onClick={() => setActivePanel('list')}
        >
          My packages list
        </button>
      </div>

      {notice && <p className={noticeClass}>{notice}</p>}
      {mutationError && <ErrorState error={mutationError} />}
      {filePackages.error && <ErrorState error={filePackages.error} />}
      {downloadError && <p className={errorClass}>{downloadError}</p>}

      {activePanel === 'upload' ? (
        <UploadPanel
          files={files}
          formErrors={formErrors}
          isPending={createPackage.isPending}
          name={name}
          password={password}
          publicAccess={publicAccess}
          totalSelectedSize={totalSelectedSize}
          onFilesSelected={selectFiles}
          onNameChange={setName}
          onPasswordChange={setPassword}
          onPublicAccessChange={setPublicAccess}
          onRemoveFile={removeFile}
          onSubmit={submitPackage}
        />
      ) : (
        <PackageList
          deletePending={deletePackage.isPending}
          filePackages={filePackages.data?.file_packages ?? []}
          isLoading={filePackages.isLoading}
          togglePending={toggleVisibility.isPending}
          onDelete={deleteFilePackageRecord}
          onDownload={downloadPackage}
          onCopyLink={(filePackage, downloadUrl) =>
            void copyDownloadLink(filePackage, downloadUrl)
          }
          onToggleVisibility={togglePackageVisibility}
          copiedPackageId={copiedPackageId}
        />
      )}
    </section>
  );
}

type UploadPanelProps = {
  files: File[];
  formErrors: FormErrors;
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

function UploadPanel({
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
}: UploadPanelProps) {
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

type PackageListProps = {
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

function PackageList({
  copiedPackageId,
  deletePending,
  filePackages,
  isLoading,
  togglePending,
  onCopyLink,
  onDelete,
  onDownload,
  onToggleVisibility,
}: PackageListProps) {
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
      {filePackages.map((filePackage) => {
        const absoluteDownloadUrl = filePackage.download_url
          ? toAbsoluteDownloadUrl(filePackage.download_url)
          : '';

        return (
          <li key={filePackage.id}>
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
                    href={absoluteDownloadUrl}
                    download={filePackage.zip_filename}
                    className={downloadLinkClass}
                    onClick={(event) =>
                      onDownload(event, filePackage, absoluteDownloadUrl)
                    }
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
                        onClick={() =>
                          onCopyLink(filePackage, absoluteDownloadUrl)
                        }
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
          </li>
        );
      })}
    </ul>
  );
}

async function downloadArchive(filePackage: FilePackage, downloadUrl: string) {
  const accessToken = getAccessToken();
  const response = await fetch(downloadUrl, {
    credentials: 'include',
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
  });

  if (!response.ok) {
    throw new Error('Download failed.');
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = objectUrl;
  link.download = filePackage.zip_filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}

function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function formatBytes(value: number) {
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;

  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

function fileKey(file: File) {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

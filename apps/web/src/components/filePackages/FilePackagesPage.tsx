import type { CreateFilePackageInput, FilePackage } from '@forum/shared';
import {
  type ChangeEvent,
  type FormEvent,
  type MouseEvent,
  useMemo,
  useState,
} from 'react';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
import { useAuth } from '../../ui/auth/useAuth';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { useCreateFilePackage } from '../../hooks/queries/filePackages/useCreateFilePackage';
import { useDeleteFilePackage } from '../../hooks/queries/filePackages/useDeleteFilePackage';
import { useFilePackages } from '../../hooks/queries/filePackages/useFilePackages';
import { useToggleFilePackageVisibility } from '../../hooks/queries/filePackages/useToggleFilePackageVisibility';
import { downloadFilePackageArchive } from '../../utils/filePackages/downloadFilePackageArchive';
import { fileKey } from '../../utils/filePackages/fileKey';
import {
  type FilePackageUploadFormErrors,
  validateFilePackageUploadForm,
} from '../../utils/filePackages/validateFilePackageUploadForm';
import { FilePackageList } from './FilePackageList';
import { FilePackageTabs } from './FilePackageTabs';
import { FilePackageUploadPanel } from './FilePackageUploadPanel';

type ActivePanel = 'upload' | 'list';

const pageClass = 'mx-auto w-full max-w-5xl space-y-6';
const headerClass = 'space-y-2';
const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';
const subtitleClass = 'text-sm text-zinc-600 dark:text-zinc-400';
const errorClass = 'text-sm text-rose-600 dark:text-rose-400';
const noticeClass =
  'rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200';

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
  const [formErrors, setFormErrors] = useState<FilePackageUploadFormErrors>({});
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
    const errors = validateFilePackageUploadForm({
      name,
      files,
      publicAccess,
      totalSelectedSize,
    });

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

  return (
    <section className={pageClass}>
      <div className={headerClass}>
        <h1 className={titleClass}>Files</h1>
        <p className={subtitleClass}>
          Create password-protected ZIP packages and manage your downloads.
        </p>
      </div>

      <FilePackageTabs activePanel={activePanel} onChange={setActivePanel} />

      {notice && <p className={noticeClass}>{notice}</p>}
      {mutationError && <ErrorState error={mutationError} />}
      {filePackages.error && <ErrorState error={filePackages.error} />}
      {downloadError && <p className={errorClass}>{downloadError}</p>}

      {activePanel === 'upload' ? (
        <FilePackageUploadPanel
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
        <FilePackageList
          copiedPackageId={copiedPackageId}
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
        />
      )}
    </section>
  );
}

async function copyTextToClipboard(text: string) {
  if (window.isSecureContext && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  copyTextWithTextarea(text);
}

function copyTextWithTextarea(text: string) {
  const textarea = document.createElement('textarea');

  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  textarea.style.top = '0';

  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();

  try {
    const copied = document.execCommand('copy');

    if (!copied) {
      throw new Error('Copy command failed.');
    }
  } finally {
    textarea.remove();
  }
}

import { type ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import { createPreviewUrl, revokePreviewUrl } from '../../helpers/filePreviews';
import { joinClasses } from '../../helpers/joinClasses';
import { Button } from '../primitives/button/Button';

type Variant = 'default' | 'icon';

type Props = {
  files: File[];
  inputId: string;
  maxCount: number;
  variant?: Variant;
  disabled?: boolean;
  onFilesChange: (files: File[]) => void;
};

type Preview = {
  file: File;
  url: string;
};

const acceptedTypes = ['image/jpeg', 'image/png'];
const wrapperClass = 'space-y-3';
const labelBaseClass =
  'inline-flex cursor-pointer rounded-md border border-zinc-300 bg-white font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900';
const labelClass = `${labelBaseClass} px-3 py-2 text-sm`;
const disabledLabelClass = 'cursor-not-allowed opacity-60';
const inputClass = 'sr-only';
const hintClass = 'text-xs text-zinc-500 dark:text-zinc-500';
const errorClass = 'text-xs font-medium text-red-600 dark:text-red-400';
const previewsClass = 'grid grid-cols-3 gap-2';
const previewItemClass =
  'relative overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900';
const previewImageClass = 'h-24 w-full object-cover';
const removeButtonClass = 'absolute right-1 top-1';
const iconWrapperClass = 'relative inline-flex shrink-0';
const iconButtonClass = `relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-300
  bg-white text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60
  dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800`;
const iconBadgeClass =
  'absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-zinc-950 px-1 text-[10px] font-semibold leading-none text-white dark:bg-zinc-100 dark:text-zinc-950';
const iconFeedbackClass =
  'absolute bottom-full left-0 z-30 mb-2 w-52 max-w-[calc(100vw-2rem)] rounded-lg border border-zinc-200 bg-white p-2 shadow-lg dark:border-zinc-800 dark:bg-zinc-950';
const iconStatusClass = 'text-xs text-zinc-500 dark:text-zinc-400';
const iconPreviewsClass = 'mt-1 grid grid-cols-3 gap-1.5';
const iconPreviewItemClass =
  'relative overflow-hidden rounded-md border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900';
const iconPreviewImageClass = 'h-11 w-full object-cover';
const iconRemoveButtonClass = `absolute right-0.5 top-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full
  bg-zinc-950/80 text-xs font-semibold leading-none text-white transition hover:bg-zinc-950
  disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100/90 dark:text-zinc-950 dark:hover:bg-white`;

export function ImageUploadInput({
  files,
  inputId,
  maxCount,
  variant = 'default',
  disabled = false,
  onFilesChange,
}: Props) {
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const previews = useMemo<Preview[]>(
    () =>
      files.map((file) => ({
        file,
        url: createPreviewUrl(file),
      })),
    [files],
  );
  const canAddMore = !disabled && files.length < maxCount;
  const isIconVariant = variant === 'icon';
  const labelClasses = joinClasses(
    labelClass,
    canAddMore ? null : disabledLabelClass,
  );
  const statusText = `${files.length}/${maxCount} images`;
  const iconTitle = files.length > 0 ? statusText : 'Add images';
  const showIconFeedback =
    isIconVariant && (Boolean(error) || previews.length > 0);

  useEffect(
    () => () => {
      previews.forEach((preview) => revokePreviewUrl(preview.url));
    },
    [previews],
  );

  function handleFilesSelected(event: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.target.files ?? []);
    const validFiles = selectedFiles.filter((file) =>
      acceptedTypes.includes(file.type),
    );

    if (validFiles.length !== selectedFiles.length) {
      setError('Only JPG and PNG images are supported.');
    } else {
      setError(null);
    }

    onFilesChange([...files, ...validFiles].slice(0, maxCount));
    event.target.value = '';
  }

  function removeFile(fileToRemove: File) {
    onFilesChange(files.filter((file) => file !== fileToRemove));
  }

  function openFilePicker() {
    inputRef.current?.click();
  }

  const fileInput = (
    <input
      ref={inputRef}
      id={inputId}
      type="file"
      accept="image/jpeg,image/png"
      multiple
      className={inputClass}
      disabled={!canAddMore}
      tabIndex={isIconVariant ? -1 : undefined}
      onChange={handleFilesSelected}
    />
  );

  if (isIconVariant) {
    return (
      <div className={iconWrapperClass}>
        <button
          type="button"
          className={iconButtonClass}
          aria-label="Add images"
          title={iconTitle}
          disabled={!canAddMore}
          onClick={openFilePicker}
        >
          <ImageIcon />
          {files.length > 0 && (
            <span className={iconBadgeClass} aria-hidden="true">
              {files.length}
            </span>
          )}
        </button>
        {fileInput}

        <span className="sr-only" aria-live="polite">
          {error ?? statusText}
        </span>

        {showIconFeedback && (
          <div className={iconFeedbackClass}>
            {error && <p className={errorClass}>{error}</p>}
            {previews.length > 0 && (
              <>
                <p className={iconStatusClass}>{statusText}</p>
                <div className={iconPreviewsClass}>
                  {previews.map((preview) => (
                    <div
                      key={`${preview.file.name}-${preview.url}`}
                      className={iconPreviewItemClass}
                    >
                      <img
                        src={preview.url}
                        alt={preview.file.name}
                        className={iconPreviewImageClass}
                      />
                      <button
                        type="button"
                        className={iconRemoveButtonClass}
                        aria-label={`Remove ${preview.file.name}`}
                        onClick={() => removeFile(preview.file)}
                        disabled={disabled}
                      >
                        x
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={wrapperClass}>
      <label
        className={labelClasses}
        htmlFor={inputId}
        aria-disabled={!canAddMore}
      >
        Add images
      </label>
      {fileInput}
      <p className={hintClass}>
        JPG or PNG only. {files.length}/{maxCount} selected.
      </p>
      {error && <p className={errorClass}>{error}</p>}

      {previews.length > 0 && (
        <div className={previewsClass}>
          {previews.map((preview) => (
            <div
              key={`${preview.file.name}-${preview.url}`}
              className={previewItemClass}
            >
              <img
                src={preview.url}
                alt={preview.file.name}
                className={previewImageClass}
              />
              <div className={removeButtonClass}>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => removeFile(preview.file)}
                  disabled={disabled}
                >
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ImageIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="8.5" cy="10.5" r="1.5" />
      <path d="m21 15-4.5-4.5L10 17" />
      <path d="m14 17-2.5-2.5L7 19" />
    </svg>
  );
}

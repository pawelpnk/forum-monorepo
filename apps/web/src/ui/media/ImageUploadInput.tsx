import { type ChangeEvent, useEffect, useMemo, useState } from 'react';
import { Button } from '../primitives/button/Button';

type Props = {
  files: File[];
  inputId: string;
  maxCount: number;
  disabled?: boolean;
  onFilesChange: (files: File[]) => void;
};

type Preview = {
  file: File;
  url: string;
};

const acceptedTypes = ['image/jpeg', 'image/png'];
const wrapperClass = 'space-y-3';
const labelClass =
  'inline-flex cursor-pointer rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900';
const disabledLabelClass = 'cursor-not-allowed opacity-60';
const inputClass = 'sr-only';
const hintClass = 'text-xs text-zinc-500 dark:text-zinc-500';
const errorClass = 'text-xs font-medium text-red-600 dark:text-red-400';
const previewsClass = 'grid grid-cols-3 gap-2';
const previewItemClass =
  'relative overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900';
const previewImageClass = 'h-24 w-full object-cover';
const removeButtonClass = 'absolute right-1 top-1';

export function ImageUploadInput({
  files,
  inputId,
  maxCount,
  disabled = false,
  onFilesChange,
}: Props) {
  const [error, setError] = useState<string | null>(null);
  const previews = useMemo<Preview[]>(
    () =>
      files.map((file) => ({
        file,
        url: createPreviewUrl(file),
      })),
    [files],
  );
  const canAddMore = !disabled && files.length < maxCount;
  const labelClasses = [labelClass, canAddMore ? '' : disabledLabelClass]
    .filter(Boolean)
    .join(' ');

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

  return (
    <div className={wrapperClass}>
      <label className={labelClasses} htmlFor={inputId}>
        Add images
      </label>
      <input
        id={inputId}
        type="file"
        accept="image/jpeg,image/png"
        multiple
        className={inputClass}
        disabled={!canAddMore}
        onChange={handleFilesSelected}
      />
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

function createPreviewUrl(file: File) {
  if (typeof URL.createObjectURL === 'function') {
    return URL.createObjectURL(file);
  }

  return file.name;
}

function revokePreviewUrl(url: string) {
  if (typeof URL.revokeObjectURL === 'function') {
    URL.revokeObjectURL(url);
  }
}

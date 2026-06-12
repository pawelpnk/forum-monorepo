import { type ChangeEvent, useEffect, useMemo, useState } from 'react';
import { createPreviewUrl, revokePreviewUrl } from '../../helpers/filePreviews';
import { joinClasses } from '../../helpers/joinClasses';
import { Button } from '../primitives/button/Button';

type Props = {
  files: File[];
  inputId: string;
  maxCount: number;
  compact?: boolean;
  disabled?: boolean;
  onFilesChange: (files: File[]) => void;
};

type Preview = {
  file: File;
  url: string;
};

const acceptedTypes = ['image/jpeg', 'image/png'];
const wrapperClass = 'space-y-3';
const compactWrapperClass = 'space-y-2 sm:space-y-3';
const labelBaseClass =
  'inline-flex cursor-pointer rounded-md border border-zinc-300 bg-white font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900';
const labelClass = `${labelBaseClass} px-3 py-2 text-sm`;
const compactLabelClass = `${labelBaseClass} px-2.5 py-1.5 text-xs sm:px-3 sm:py-2 sm:text-sm`;
const disabledLabelClass = 'cursor-not-allowed opacity-60';
const inputClass = 'sr-only';
const hintClass = 'text-xs text-zinc-500 dark:text-zinc-500';
const errorClass = 'text-xs font-medium text-red-600 dark:text-red-400';
const previewsClass = 'grid grid-cols-3 gap-2';
const compactPreviewsClass = 'grid grid-cols-3 gap-1.5 sm:gap-2';
const previewItemClass =
  'relative overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900';
const previewImageClass = 'h-24 w-full object-cover';
const compactPreviewImageClass = 'h-16 w-full object-cover sm:h-24';
const removeButtonClass = 'absolute right-1 top-1';
const compactRemoveButtonClass = '!px-2 !py-1 !text-xs';

export function ImageUploadInput({
  files,
  inputId,
  maxCount,
  compact = false,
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
  const labelClasses = joinClasses(
    compact ? compactLabelClass : labelClass,
    canAddMore ? null : disabledLabelClass,
  );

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
    <div className={compact ? compactWrapperClass : wrapperClass}>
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
        <div className={compact ? compactPreviewsClass : previewsClass}>
          {previews.map((preview) => (
            <div
              key={`${preview.file.name}-${preview.url}`}
              className={previewItemClass}
            >
              <img
                src={preview.url}
                alt={preview.file.name}
                className={
                  compact ? compactPreviewImageClass : previewImageClass
                }
              />
              <div className={removeButtonClass}>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className={compact ? compactRemoveButtonClass : undefined}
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

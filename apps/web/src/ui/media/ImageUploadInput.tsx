import { type ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import { createPreviewUrl, revokePreviewUrl } from '../../helpers/filePreviews';
import { joinClasses } from '../../helpers/joinClasses';
import { ImageIcon } from '../icons';
import { Button } from '../primitives/button/Button';
import {
  wrapperClass,
  labelClass,
  disabledLabelClass,
  inputClass,
  hintClass,
  errorClass,
  previewsClass,
  previewItemClass,
  previewImageClass,
  removeButtonClass,
  iconWrapperClass,
  iconButtonClass,
  iconBadgeClass,
  iconFeedbackClass,
  iconStatusClass,
  iconScreenReaderStatusClass,
  iconPreviewsClass,
  iconPreviewItemClass,
  iconPreviewImageClass,
  iconRemoveButtonClass,
} from '../../styles/ui/media/ImageUploadInput';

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
const ADD_IMAGES_LABEL = 'Add images';
const IMAGE_STATUS_LABEL = 'images';
const SUPPORTED_IMAGES_ERROR = 'Only JPG and PNG images are supported.';
const IMAGE_HINT_PREFIX = 'JPG or PNG only.';
const SELECTED_LABEL = 'selected.';
const REMOVE_LABEL = 'Remove';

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
  const statusText = `${files.length}/${maxCount} ${IMAGE_STATUS_LABEL}`;
  const iconTitle = files.length > 0 ? statusText : ADD_IMAGES_LABEL;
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
      setError(SUPPORTED_IMAGES_ERROR);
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

  if (isIconVariant) {
    return (
      <div className={iconWrapperClass}>
        <button
          type="button"
          className={iconButtonClass}
          aria-label={ADD_IMAGES_LABEL}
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
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="image/jpeg,image/png"
          multiple
          className={inputClass}
          disabled={!canAddMore}
          tabIndex={-1}
          onChange={handleFilesSelected}
        />

        <span className={iconScreenReaderStatusClass} aria-live="polite">
          {error ?? statusText}
        </span>

        {showIconFeedback && (
          <div className={iconFeedbackClass}>
            {error && <p className={errorClass}>{error}</p>}
            {previews.length > 0 && (
              <>
                <p className={iconStatusClass}>{statusText}</p>
                <div className={iconPreviewsClass}>
                  {previews.map((preview) => {
                    const removeAriaLabel = `${REMOVE_LABEL} ${preview.file.name}`;

                    function removePreviewFile() {
                      removeFile(preview.file);
                    }

                    return (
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
                          aria-label={removeAriaLabel}
                          onClick={removePreviewFile}
                          disabled={disabled}
                        >
                          x
                        </button>
                      </div>
                    );
                  })}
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
        {ADD_IMAGES_LABEL}
      </label>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png"
        multiple
        className={inputClass}
        disabled={!canAddMore}
        onChange={handleFilesSelected}
      />
      <p className={hintClass}>
        {IMAGE_HINT_PREFIX} {files.length}/{maxCount} {SELECTED_LABEL}
      </p>
      {error && <p className={errorClass}>{error}</p>}

      {previews.length > 0 && (
        <div className={previewsClass}>
          {previews.map((preview) => {
            function removePreviewFile() {
              removeFile(preview.file);
            }

            return (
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
                    onClick={removePreviewFile}
                    disabled={disabled}
                  >
                    {REMOVE_LABEL}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

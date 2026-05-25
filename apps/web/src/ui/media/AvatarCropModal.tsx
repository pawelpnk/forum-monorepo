import {
  type ChangeEvent,
  type SyntheticEvent,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { UploadAvatarCrop } from '@forum/shared';
import { Button } from '../primitives/button/Button';

type Props = {
  file: File | null;
  isPending: boolean;
  onCancel: () => void;
  onConfirm: (crop: UploadAvatarCrop) => void;
};

type ImageSize = {
  width: number;
  height: number;
};

const backdropClass =
  'fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4';
const dialogClass =
  'w-full max-w-lg rounded-xl bg-white p-5 shadow-2xl dark:bg-zinc-950';
const titleClass = 'text-lg font-semibold text-zinc-950 dark:text-zinc-50';
const previewWrapperClass = 'mt-4 flex justify-center';
const previewClass =
  'h-40 w-40 overflow-hidden rounded-full border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900';
const previewImageClass = 'h-full w-full object-cover';
const controlsClass = 'mt-4 space-y-3';
const controlLabelClass = 'block text-sm text-zinc-700 dark:text-zinc-300';
const rangeClass = 'mt-1 w-full';
const actionsClass = 'mt-5 flex justify-end gap-2';

export function AvatarCropModal({
  file,
  isPending,
  onCancel,
  onConfirm,
}: Props) {
  const [imageSize, setImageSize] = useState<ImageSize | null>(null);
  const [cropSize, setCropSize] = useState(1);
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const objectUrl = useMemo(
    () => (file ? createPreviewUrl(file) : null),
    [file],
  );

  useEffect(
    () => () => {
      if (objectUrl) revokePreviewUrl(objectUrl);
    },
    [objectUrl],
  );

  if (!file || !objectUrl) return null;

  const maxCropSize = imageSize
    ? Math.min(imageSize.width, imageSize.height)
    : 1;
  const resolvedCropSize = Math.max(1, Math.round(cropSize * maxCropSize));
  const maxX = imageSize ? imageSize.width - resolvedCropSize : 0;
  const maxY = imageSize ? imageSize.height - resolvedCropSize : 0;
  const previewObjectPosition = imageSize
    ? `${-Math.min(cropX, maxX)}px ${-Math.min(cropY, maxY)}px`
    : 'center';

  function handleImageLoad(event: SyntheticEvent<HTMLImageElement>) {
    const nextSize = {
      width: event.currentTarget.naturalWidth,
      height: event.currentTarget.naturalHeight,
    };
    const nextCropSize = Math.min(nextSize.width, nextSize.height);

    setImageSize(nextSize);
    setCropSize(1);
    setCropX(Math.max(0, Math.floor((nextSize.width - nextCropSize) / 2)));
    setCropY(Math.max(0, Math.floor((nextSize.height - nextCropSize) / 2)));
  }

  function handleCropSizeChange(event: ChangeEvent<HTMLInputElement>) {
    setCropSize(Number(event.target.value));
  }

  function confirmCrop() {
    onConfirm({
      crop_x: Math.min(cropX, maxX),
      crop_y: Math.min(cropY, maxY),
      crop_width: resolvedCropSize,
      crop_height: resolvedCropSize,
    });
  }

  return (
    <div className={backdropClass} role="dialog" aria-modal="true">
      <div className={dialogClass}>
        <h2 className={titleClass}>Crop avatar</h2>

        <div className={previewWrapperClass}>
          <div className={previewClass}>
            <img
              src={objectUrl}
              alt="Avatar crop preview"
              className={previewImageClass}
              style={{
                objectPosition: previewObjectPosition,
              }}
              onLoad={handleImageLoad}
            />
          </div>
        </div>

        <div className={controlsClass}>
          <label className={controlLabelClass}>
            Crop size
            <input
              type="range"
              min="0.25"
              max="1"
              step="0.01"
              value={cropSize}
              className={rangeClass}
              onChange={handleCropSizeChange}
            />
          </label>
          <label className={controlLabelClass}>
            Horizontal position
            <input
              type="range"
              min="0"
              max={Math.max(maxX, 0)}
              value={Math.min(cropX, maxX)}
              className={rangeClass}
              onChange={(event) => setCropX(Number(event.target.value))}
              disabled={!imageSize}
            />
          </label>
          <label className={controlLabelClass}>
            Vertical position
            <input
              type="range"
              min="0"
              max={Math.max(maxY, 0)}
              value={Math.min(cropY, maxY)}
              className={rangeClass}
              onChange={(event) => setCropY(Number(event.target.value))}
              disabled={!imageSize}
            />
          </label>
        </div>

        <div className={actionsClass}>
          <Button variant="secondary" onClick={onCancel} disabled={isPending}>
            Cancel
          </Button>
          <Button onClick={confirmCrop} disabled={isPending || !imageSize}>
            {isPending ? 'Uploading...' : 'Save avatar'}
          </Button>
        </div>
      </div>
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

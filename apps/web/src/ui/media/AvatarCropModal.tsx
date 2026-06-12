import {
  type ChangeEvent,
  type SyntheticEvent,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { UploadAvatarCrop } from '@forum/shared';
import { createPreviewUrl, revokePreviewUrl } from '../../helpers/filePreviews';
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

const previewSize = 160;

const backdropClass =
  'fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4';
const dialogClass =
  'w-full max-w-lg rounded-xl bg-white p-5 shadow-2xl dark:bg-zinc-950';
const titleClass = 'text-lg font-semibold text-zinc-950 dark:text-zinc-50';
const previewWrapperClass = 'mt-4 flex justify-center';
const previewClass =
  'relative h-40 w-40 overflow-hidden rounded-full border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900';
const previewImageClass = 'absolute left-0 top-0 max-w-none select-none';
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
  const [cropSizeRatio, setCropSizeRatio] = useState(1);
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
  const resolvedCropSize = Math.max(
    1,
    Math.round(cropSizeRatio * maxCropSize),
  );
  const maxX = imageSize ? Math.max(imageSize.width - resolvedCropSize, 0) : 0;
  const maxY = imageSize ? Math.max(imageSize.height - resolvedCropSize, 0) : 0;
  const resolvedCropX = clamp(cropX, 0, maxX);
  const resolvedCropY = clamp(cropY, 0, maxY);
  const previewScale = previewSize / resolvedCropSize;
  const previewImageStyle = imageSize
    ? {
        width: `${imageSize.width * previewScale}px`,
        height: `${imageSize.height * previewScale}px`,
        transform: `translate(${-resolvedCropX * previewScale}px, ${
          -resolvedCropY * previewScale
        }px)`,
      }
    : undefined;

  function handleImageLoad(event: SyntheticEvent<HTMLImageElement>) {
    const nextSize = {
      width: event.currentTarget.naturalWidth,
      height: event.currentTarget.naturalHeight,
    };
    const nextCropSize = Math.min(nextSize.width, nextSize.height);

    setImageSize(nextSize);
    setCropSizeRatio(1);
    setCropX(Math.max(0, Math.floor((nextSize.width - nextCropSize) / 2)));
    setCropY(Math.max(0, Math.floor((nextSize.height - nextCropSize) / 2)));
  }

  function handleCropSizeChange(event: ChangeEvent<HTMLInputElement>) {
    const nextCropSizeRatio = Number(event.target.value);
    const nextCropSize = Math.max(
      1,
      Math.round(nextCropSizeRatio * maxCropSize),
    );
    const nextMaxX = imageSize ? Math.max(imageSize.width - nextCropSize, 0) : 0;
    const nextMaxY = imageSize
      ? Math.max(imageSize.height - nextCropSize, 0)
      : 0;

    setCropSizeRatio(nextCropSizeRatio);
    setCropX((current) => clamp(current, 0, nextMaxX));
    setCropY((current) => clamp(current, 0, nextMaxY));
  }

  function confirmCrop() {
    onConfirm({
      crop_x: resolvedCropX,
      crop_y: resolvedCropY,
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
              style={previewImageStyle}
              draggable={false}
              onLoad={handleImageLoad}
            />
          </div>
        </div>

        <div className={controlsClass}>
          <label className={controlLabelClass}>
            Zoom
            <input
              type="range"
              min="0.25"
              max="1"
              step="0.01"
              value={cropSizeRatio}
              className={rangeClass}
              onChange={handleCropSizeChange}
              disabled={!imageSize}
            />
          </label>

          <label className={controlLabelClass}>
            Horizontal position
            <input
              type="range"
              min="0"
              max={maxX}
              value={resolvedCropX}
              className={rangeClass}
              onChange={(event) => setCropX(Number(event.target.value))}
              disabled={!imageSize || maxX === 0}
            />
          </label>

          <label className={controlLabelClass}>
            Vertical position
            <input
              type="range"
              min="0"
              max={maxY}
              value={resolvedCropY}
              className={rangeClass}
              onChange={(event) => setCropY(Number(event.target.value))}
              disabled={!imageSize || maxY === 0}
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

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

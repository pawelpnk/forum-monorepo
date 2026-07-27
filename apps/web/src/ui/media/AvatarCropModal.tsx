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
import {
  backdropClass,
  dialogClass,
  titleClass,
  previewWrapperClass,
  previewClass,
  previewImageClass,
  controlsClass,
  controlLabelClass,
  rangeClass,
  actionsClass,
} from '../../styles/ui/media/AvatarCropModal';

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
const CROP_AVATAR_TITLE = 'Crop avatar';
const AVATAR_CROP_PREVIEW_ALT = 'Avatar crop preview';
const ZOOM_LABEL = 'Zoom';
const HORIZONTAL_POSITION_LABEL = 'Horizontal position';
const VERTICAL_POSITION_LABEL = 'Vertical position';
const CANCEL_LABEL = 'Cancel';
const UPLOADING_LABEL = 'Uploading...';
const SAVE_AVATAR_LABEL = 'Save avatar';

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
  const resolvedCropSize = Math.max(1, Math.round(cropSizeRatio * maxCropSize));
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

  const isPendingButtonLabel = isPending ? UPLOADING_LABEL : SAVE_AVATAR_LABEL;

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
    const nextMaxX = imageSize
      ? Math.max(imageSize.width - nextCropSize, 0)
      : 0;
    const nextMaxY = imageSize
      ? Math.max(imageSize.height - nextCropSize, 0)
      : 0;

    setCropSizeRatio(nextCropSizeRatio);
    setCropX((current) => clamp(current, 0, nextMaxX));
    setCropY((current) => clamp(current, 0, nextMaxY));
  }

  function handleCropXChange(event: ChangeEvent<HTMLInputElement>) {
    setCropX(Number(event.target.value));
  }

  function handleCropYChange(event: ChangeEvent<HTMLInputElement>) {
    setCropY(Number(event.target.value));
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
        <h2 className={titleClass}>{CROP_AVATAR_TITLE}</h2>

        <div className={previewWrapperClass}>
          <div className={previewClass}>
            <img
              src={objectUrl}
              alt={AVATAR_CROP_PREVIEW_ALT}
              className={previewImageClass}
              style={previewImageStyle}
              draggable={false}
              onLoad={handleImageLoad}
            />
          </div>
        </div>

        <div className={controlsClass}>
          <label className={controlLabelClass}>
            {ZOOM_LABEL}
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
            {HORIZONTAL_POSITION_LABEL}
            <input
              type="range"
              min="0"
              max={maxX}
              value={resolvedCropX}
              className={rangeClass}
              onChange={handleCropXChange}
              disabled={!imageSize || maxX === 0}
            />
          </label>

          <label className={controlLabelClass}>
            {VERTICAL_POSITION_LABEL}
            <input
              type="range"
              min="0"
              max={maxY}
              value={resolvedCropY}
              className={rangeClass}
              onChange={handleCropYChange}
              disabled={!imageSize || maxY === 0}
            />
          </label>
        </div>

        <div className={actionsClass}>
          <Button variant="secondary" onClick={onCancel} disabled={isPending}>
            {CANCEL_LABEL}
          </Button>
          <Button onClick={confirmCrop} disabled={isPending || !imageSize}>
            {isPendingButtonLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

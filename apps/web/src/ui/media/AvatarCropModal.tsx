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

const PREVIEW_SIZE = 160;
const MIN_CROP_SIZE = 1;
const INITIAL_CROP_SIZE_RATIO = 1;
const MIN_CROP_POSITION = 0;
const CENTER_OFFSET_DIVISOR = 2;
const ZOOM_MIN_VALUE = '0.25';
const ZOOM_MAX_VALUE = '1';
const ZOOM_STEP_VALUE = '0.01';
const POSITION_MIN_VALUE = String(MIN_CROP_POSITION);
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
  const [cropSizeRatio, setCropSizeRatio] = useState(INITIAL_CROP_SIZE_RATIO);
  const [cropX, setCropX] = useState(MIN_CROP_POSITION);
  const [cropY, setCropY] = useState(MIN_CROP_POSITION);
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
    : MIN_CROP_SIZE;
  const resolvedCropSize = Math.max(
    MIN_CROP_SIZE,
    Math.round(cropSizeRatio * maxCropSize),
  );
  const maxX = imageSize
    ? Math.max(imageSize.width - resolvedCropSize, MIN_CROP_POSITION)
    : MIN_CROP_POSITION;
  const maxY = imageSize
    ? Math.max(imageSize.height - resolvedCropSize, MIN_CROP_POSITION)
    : MIN_CROP_POSITION;
  const resolvedCropX = clamp(cropX, MIN_CROP_POSITION, maxX);
  const resolvedCropY = clamp(cropY, MIN_CROP_POSITION, maxY);
  const previewScale = PREVIEW_SIZE / resolvedCropSize;
  const previewImageStyle = imageSize
    ? {
        width: `${imageSize.width * previewScale}px`,
        height: `${imageSize.height * previewScale}px`,
        transform: `translate(${-resolvedCropX * previewScale}px, ${
          -resolvedCropY * previewScale
        }px)`,
      }
    : undefined;
  const cropControlsDisabled = !imageSize;
  const horizontalPositionDisabled = !imageSize || maxX === MIN_CROP_POSITION;
  const verticalPositionDisabled = !imageSize || maxY === MIN_CROP_POSITION;
  const saveAvatarDisabled = isPending || !imageSize;
  const saveAvatarButtonLabel = isPending ? UPLOADING_LABEL : SAVE_AVATAR_LABEL;

  function clamp(value: number, min: number, max: number) {
    return Math.min(Math.max(value, min), max);
  }

  function handleImageLoad(event: SyntheticEvent<HTMLImageElement>) {
    const nextSize = {
      width: event.currentTarget.naturalWidth,
      height: event.currentTarget.naturalHeight,
    };
    const nextCropSize = Math.min(nextSize.width, nextSize.height);

    setImageSize(nextSize);
    setCropSizeRatio(INITIAL_CROP_SIZE_RATIO);
    setCropX(
      Math.max(
        MIN_CROP_POSITION,
        Math.floor((nextSize.width - nextCropSize) / CENTER_OFFSET_DIVISOR),
      ),
    );
    setCropY(
      Math.max(
        MIN_CROP_POSITION,
        Math.floor((nextSize.height - nextCropSize) / CENTER_OFFSET_DIVISOR),
      ),
    );
  }

  function handleCropSizeChange(event: ChangeEvent<HTMLInputElement>) {
    const nextCropSizeRatio = Number(event.target.value);
    const nextCropSize = Math.max(
      MIN_CROP_SIZE,
      Math.round(nextCropSizeRatio * maxCropSize),
    );
    const nextMaxX = imageSize
      ? Math.max(imageSize.width - nextCropSize, MIN_CROP_POSITION)
      : MIN_CROP_POSITION;
    const nextMaxY = imageSize
      ? Math.max(imageSize.height - nextCropSize, MIN_CROP_POSITION)
      : MIN_CROP_POSITION;

    setCropSizeRatio(nextCropSizeRatio);
    setCropX((current) => clamp(current, MIN_CROP_POSITION, nextMaxX));
    setCropY((current) => clamp(current, MIN_CROP_POSITION, nextMaxY));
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
              min={ZOOM_MIN_VALUE}
              max={ZOOM_MAX_VALUE}
              step={ZOOM_STEP_VALUE}
              value={cropSizeRatio}
              className={rangeClass}
              onChange={handleCropSizeChange}
              disabled={cropControlsDisabled}
            />
          </label>

          <label className={controlLabelClass}>
            {HORIZONTAL_POSITION_LABEL}
            <input
              type="range"
              min={POSITION_MIN_VALUE}
              max={maxX}
              value={resolvedCropX}
              className={rangeClass}
              onChange={handleCropXChange}
              disabled={horizontalPositionDisabled}
            />
          </label>

          <label className={controlLabelClass}>
            {VERTICAL_POSITION_LABEL}
            <input
              type="range"
              min={POSITION_MIN_VALUE}
              max={maxY}
              value={resolvedCropY}
              className={rangeClass}
              onChange={handleCropYChange}
              disabled={verticalPositionDisabled}
            />
          </label>
        </div>

        <div className={actionsClass}>
          <Button variant="secondary" onClick={onCancel} disabled={isPending}>
            {CANCEL_LABEL}
          </Button>
          <Button onClick={confirmCrop} disabled={saveAvatarDisabled}>
            {saveAvatarButtonLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

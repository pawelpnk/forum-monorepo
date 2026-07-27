import { useState } from 'react';
import type { ImageAttachment } from '@forum/shared';
import { ImageLightbox } from './ImageLightbox';
import {
  contentGridClass,
  messageGridClass,
  imageButtonClass,
  contentImageClass,
  messageImageClass,
} from '../../styles/ui/media/ImageGrid';

type Props = {
  images: ImageAttachment[];
  variant?: 'content' | 'message';
  onMediaLoad?: () => void;
};

const ATTACHED_UPLOAD_ALT = 'Attached upload';

export function ImageGrid({ images, variant = 'content', onMediaLoad }: Props) {
  const [activeImage, setActiveImage] = useState<ImageAttachment | null>(null);
  const gridClass = variant === 'message' ? messageGridClass : contentGridClass;
  const imageClass =
    variant === 'message' ? messageImageClass : contentImageClass;

  if (images.length === 0) return null;

  function closeLightbox() {
    setActiveImage(null);
  }

  return (
    <>
      <div className={gridClass}>
        {images.map((image) => {
          function openLightbox() {
            setActiveImage(image);
          }

          return (
            <button
              key={image.id}
              type="button"
              className={imageButtonClass}
              onClick={openLightbox}
            >
              <img
                src={image.thumbnail_url}
                alt={ATTACHED_UPLOAD_ALT}
                className={imageClass}
                width={image.width ?? undefined}
                height={image.height ?? undefined}
                loading="lazy"
                onLoad={onMediaLoad}
                onError={onMediaLoad}
              />
            </button>
          );
        })}
      </div>

      <ImageLightbox image={activeImage} onClose={closeLightbox} />
    </>
  );
}

import { useState } from 'react';
import type { ImageAttachment } from '@forum/shared';
import { ImageLightbox } from './ImageLightbox';

type Props = {
  images: ImageAttachment[];
  variant?: 'content' | 'message';
  onMediaLoad?: () => void;
};

const contentGridClass = 'mt-4 grid gap-2 sm:grid-cols-2';
const messageGridClass = 'mt-3 grid max-w-80 gap-2';
const imageButtonClass =
  'overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 transition hover:opacity-90 dark:border-zinc-800 dark:bg-zinc-900';
const contentImageClass = 'max-h-96 w-full object-contain';
const messageImageClass = 'max-h-72 w-full object-contain';

export function ImageGrid({ images, variant = 'content', onMediaLoad }: Props) {
  const [activeImage, setActiveImage] = useState<ImageAttachment | null>(null);
  const gridClass = variant === 'message' ? messageGridClass : contentGridClass;
  const imageClass =
    variant === 'message' ? messageImageClass : contentImageClass;

  if (images.length === 0) return null;

  return (
    <>
      <div className={gridClass}>
        {images.map((image) => (
          <button
            key={image.id}
            type="button"
            className={imageButtonClass}
            onClick={() => setActiveImage(image)}
          >
            <img
              src={image.thumbnail_url}
              alt="Attached upload"
              className={imageClass}
              width={image.width ?? undefined}
              height={image.height ?? undefined}
              loading="lazy"
              onLoad={onMediaLoad}
              onError={onMediaLoad}
            />
          </button>
        ))}
      </div>

      <ImageLightbox image={activeImage} onClose={() => setActiveImage(null)} />
    </>
  );
}

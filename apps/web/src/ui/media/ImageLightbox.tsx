import { useEffect } from 'react';
import type { ImageAttachment } from '@forum/shared';
import { Button } from '../primitives/button/Button';

type Props = {
  image: ImageAttachment | null;
  onClose: () => void;
};

const backdropClass =
  'fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4';
const dialogClass =
  'relative max-h-full w-full max-w-5xl rounded-xl bg-white p-3 shadow-2xl dark:bg-zinc-950';
const imageClass = 'max-h-[82vh] w-full object-contain';
const closeClass = 'absolute right-3 top-3';

export function ImageLightbox({ image, onClose }: Props) {
  useEffect(() => {
    if (!image) return undefined;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [image, onClose]);

  if (!image) return null;

  return (
    <div className={backdropClass} role="dialog" aria-modal="true">
      <div className={dialogClass}>
        <div className={closeClass}>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
        <img src={image.url} alt="Attachment preview" className={imageClass} />
      </div>
    </div>
  );
}

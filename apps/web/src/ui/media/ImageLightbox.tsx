import { useEffect } from 'react';
import type { ImageAttachment } from '@forum/shared';
import { Button } from '../primitives/button/Button';
import {
  backdropClass,
  dialogClass,
  imageClass,
  closeClass,
} from '../../styles/ui/media/ImageLightbox';

type Props = {
  image: ImageAttachment | null;
  onClose: () => void;
};

const CLOSE_LABEL = 'Close';
const ATTACHMENT_PREVIEW_ALT = 'Attachment preview';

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
            {CLOSE_LABEL}
          </Button>
        </div>
        <img
          src={image.url}
          alt={ATTACHMENT_PREVIEW_ALT}
          className={imageClass}
        />
      </div>
    </div>
  );
}

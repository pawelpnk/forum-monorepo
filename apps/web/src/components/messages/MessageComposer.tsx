import type { FormEvent, KeyboardEvent } from 'react';
import { useEmojiTextarea } from '../../hooks/ui/emoji/useEmojiTextarea';
import { EmojiPickerButton } from '../../ui/emoji/EmojiPickerButton';
import { Button } from '../../ui/primitives/button/Button';
import { Textarea } from '../../ui/primitives/textarea/Textarea';
import { ImageUploadInput } from '../../ui/media/ImageUploadInput';

type Props = {
  body: string;
  images?: File[];
  isPending: boolean;
  onBodyChange: (body: string) => void;
  onImagesChange?: (images: File[]) => void;
  onSubmit: () => void;
};

const composerClass =
  'shrink-0 border-t border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950';
const formClass = 'space-y-3';
const inputRowClass = 'flex items-end gap-3';
const composerTextareaClass = 'max-h-32 min-h-11 resize-none';
const imageInputId = 'message-composer-images';
const maxMessageImages = 3;

export function MessageComposer({
  body,
  images = [],
  isPending,
  onBodyChange,
  onImagesChange = () => {},
  onSubmit,
}: Props) {
  const canSubmit = !isPending && (body.trim().length > 0 || images.length > 0);
  const { textareaRef, insertEmoji } = useEmojiTextarea({
    value: body,
    onChange: onBodyChange,
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitIfAllowed();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Enter' || event.shiftKey) return;

    event.preventDefault();
    submitIfAllowed();
  }

  function submitIfAllowed() {
    if (!canSubmit) return;

    onSubmit();
  }

  return (
    <div className={composerClass}>
      <form className={formClass} onSubmit={handleSubmit}>
        <ImageUploadInput
          files={images}
          inputId={imageInputId}
          maxCount={maxMessageImages}
          disabled={isPending}
          onFilesChange={onImagesChange}
        />
        <div className={inputRowClass}>
          <EmojiPickerButton disabled={isPending} onEmojiSelect={insertEmoji} />
          <Textarea
            ref={textareaRef}
            value={body}
            onChange={(event) => onBodyChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Write a message"
            rows={2}
            maxLength={5000}
            disabled={isPending}
            className={composerTextareaClass}
          />
          <Button type="submit" disabled={!canSubmit}>
            {isPending ? 'Sending...' : 'Send'}
          </Button>
        </div>
      </form>
    </div>
  );
}

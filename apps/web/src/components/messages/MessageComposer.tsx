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
  'shrink-0 border-t border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950 sm:p-4';
const formClass = 'min-w-0';
const inputRowClass =
  'grid min-w-0 grid-cols-[auto_auto_minmax(0,1fr)_auto] items-end gap-2 sm:gap-3';
const composerTextareaClass =
  'min-w-0 !min-h-10 max-h-24 resize-none py-2 sm:!min-h-11 sm:max-h-32 sm:py-2.5';
const sendButtonClass =
  'shrink-0 whitespace-nowrap !px-3 !py-2 sm:!px-4 sm:!py-2.5';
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
        <div className={inputRowClass}>
          <ImageUploadInput
            files={images}
            inputId={imageInputId}
            maxCount={maxMessageImages}
            variant="icon"
            disabled={isPending}
            onFilesChange={onImagesChange}
          />
          <EmojiPickerButton disabled={isPending} onEmojiSelect={insertEmoji} />
          <Textarea
            ref={textareaRef}
            value={body}
            onChange={(event) => onBodyChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Write a message"
            rows={1}
            maxLength={5000}
            disabled={isPending}
            className={composerTextareaClass}
          />
          <Button
            type="submit"
            className={sendButtonClass}
            disabled={!canSubmit}
          >
            {isPending ? 'Sending...' : 'Send'}
          </Button>
        </div>
      </form>
    </div>
  );
}

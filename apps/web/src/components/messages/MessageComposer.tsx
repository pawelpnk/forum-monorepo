import {
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { useEmojiTextarea } from '../../hooks/ui/emoji/useEmojiTextarea';
import { useCreateMessage } from '../../hooks/queries/messages/useCreateMessage';
import { EmojiPickerButton } from '../../ui/emoji/EmojiPickerButton';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Button } from '../../ui/primitives/button/Button';
import { Textarea } from '../../ui/primitives/textarea/Textarea';
import { ImageUploadInput } from '../../ui/media/ImageUploadInput';
import {
  composerClass,
  formClass,
  inputRowClass,
  composerTextareaClass,
  sendButtonClass,
} from '../../styles/messages/MessageComposer';

type Props = {
  conversationId: number;
};

const IMAGE_INPUT_ID = 'message-composer-images';
const MAX_MESSAGE_IMAGES = 3;
const MESSAGE_MAX_LENGTH = 5000;
const MESSAGE_PLACEHOLDER = 'Write a message';
const SENDING_MESSAGE_LABEL = 'Sending...';
const SEND_MESSAGE_LABEL = 'Send';

export function MessageComposer({ conversationId }: Props) {
  const [body, setBody] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const createMessage = useCreateMessage();
  const trimmedBody = body.trim();
  const hasMessageBody = trimmedBody.length > 0;
  const hasImages = images.length > 0;
  const isPending = createMessage.isPending;
  const canSubmit = !isPending && (hasMessageBody || hasImages);
  const sendButtonLabel = isPending
    ? SENDING_MESSAGE_LABEL
    : SEND_MESSAGE_LABEL;
  const { textareaRef, insertEmoji } = useEmojiTextarea({
    value: body,
    onChange: setBody,
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitIfAllowed();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    const shouldSubmit = event.key === 'Enter' && !event.shiftKey;

    if (!shouldSubmit) return;

    event.preventDefault();
    submitIfAllowed();
  }

  function handleBodyChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setBody(event.target.value);
  }

  function submitIfAllowed() {
    if (!canSubmit) return;

    void sendMessage();
  }

  async function sendMessage() {
    const variables = {
      conversationId,
      body: trimmedBody,
      ...(hasImages ? { images } : {}),
    };

    await createMessage.mutateAsync(variables);
    setBody('');
    setImages([]);
  }

  return (
    <div className={composerClass}>
      {createMessage.error && <ErrorState error={createMessage.error} />}

      <form className={formClass} onSubmit={handleSubmit}>
        <div className={inputRowClass}>
          <ImageUploadInput
            files={images}
            inputId={IMAGE_INPUT_ID}
            maxCount={MAX_MESSAGE_IMAGES}
            variant="icon"
            disabled={isPending}
            onFilesChange={setImages}
          />
          <EmojiPickerButton disabled={isPending} onEmojiSelect={insertEmoji} />
          <Textarea
            ref={textareaRef}
            value={body}
            onChange={handleBodyChange}
            onKeyDown={handleKeyDown}
            placeholder={MESSAGE_PLACEHOLDER}
            rows={1}
            maxLength={MESSAGE_MAX_LENGTH}
            disabled={isPending}
            className={composerTextareaClass}
          />
          <Button
            type="submit"
            className={sendButtonClass}
            disabled={!canSubmit}
          >
            {sendButtonLabel}
          </Button>
        </div>
      </form>
    </div>
  );
}

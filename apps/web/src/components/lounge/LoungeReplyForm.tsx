import { useState, type ChangeEvent } from 'react';
import { useEmojiTextarea } from '../../hooks/ui/emoji/useEmojiTextarea';
import { useCreateLoungeReply } from '../../hooks/queries/lounge/useCreateLoungeReply';
import { EmojiPickerButton } from '../../ui/emoji/EmojiPickerButton';
import { Button } from '../../ui/primitives/button/Button';
import { Textarea } from '../../ui/primitives/textarea/Textarea';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { ImageUploadInput } from '../../ui/media/ImageUploadInput';
import {
  replyFormClass,
  footerClass,
  counterClass,
  editFooterClass,
  textareaActionsClass,
} from '../../styles/lounge/LoungeReplyForm';

type Props = {
  loungePostId: number;
  onCancel: () => void;
  onCreated: () => void;
};

const MAX_LOUNGE_REPLY_IMAGES = 5;
const LOUNGE_REPLY_PLACEHOLDER = 'Write a reply...';
const REPLYING_LABEL = 'Replying...';
const POST_REPLY_LABEL = 'Post reply';
const CANCEL_LABEL = 'Cancel';

export function LoungeReplyForm({ loungePostId, onCancel, onCreated }: Props) {
  const [body, setBody] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const createReply = useCreateLoungeReply();
  const inputId = `lounge-reply-${loungePostId}-images`;
  const { textareaRef, insertEmoji } = useEmojiTextarea({
    value: body,
    onChange: setBody,
  });
  const isPending = createReply.isPending;
  const error = createReply.error;
  const hasImages = images.length > 0;
  const submitDisabled = isPending || body.trim().length === 0;
  const submitButtonLabel = isPending ? REPLYING_LABEL : POST_REPLY_LABEL;
  const replyAriaLabel = `Reply to lounge post ${loungePostId}`;
  const characterCountLabel = `${body.length} characters`;

  function submitReply() {
    const variables = hasImages
      ? { loungePostId, body, images }
      : { loungePostId, body };

    createReply.mutate(variables, {
      onSuccess: () => {
        setBody('');
        setImages([]);
        onCreated();
      },
    });
  }

  function changeBody(event: ChangeEvent<HTMLTextAreaElement>) {
    setBody(event.target.value);
  }

  return (
    <div className={replyFormClass}>
      {error && <ErrorState error={error} />}

      <Textarea
        ref={textareaRef}
        aria-label={replyAriaLabel}
        value={body}
        onChange={changeBody}
        disabled={isPending}
        placeholder={LOUNGE_REPLY_PLACEHOLDER}
      />

      <div className={textareaActionsClass}>
        <EmojiPickerButton disabled={isPending} onEmojiSelect={insertEmoji} />
      </div>

      <ImageUploadInput
        files={images}
        inputId={inputId}
        maxCount={MAX_LOUNGE_REPLY_IMAGES}
        disabled={isPending}
        onFilesChange={setImages}
      />

      <div className={footerClass}>
        <span className={counterClass}>{characterCountLabel}</span>

        <div className={editFooterClass}>
          <Button
            variant="secondary"
            size="sm"
            onClick={onCancel}
            disabled={isPending}
          >
            {CANCEL_LABEL}
          </Button>
          <Button size="sm" onClick={submitReply} disabled={submitDisabled}>
            {submitButtonLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

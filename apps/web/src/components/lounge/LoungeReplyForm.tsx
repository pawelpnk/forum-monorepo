import { useState } from 'react';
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

const maxLoungeReplyImages = 5;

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
  const submitButtonLabel = isPending ? 'Replying...' : 'Post reply';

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

  return (
    <div className={replyFormClass}>
      {error && <ErrorState error={error} />}

      <Textarea
        ref={textareaRef}
        aria-label={`Reply to lounge post ${loungePostId}`}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        disabled={isPending}
        placeholder="Write a reply..."
      />

      <div className={textareaActionsClass}>
        <EmojiPickerButton disabled={isPending} onEmojiSelect={insertEmoji} />
      </div>

      <ImageUploadInput
        files={images}
        inputId={inputId}
        maxCount={maxLoungeReplyImages}
        disabled={isPending}
        onFilesChange={setImages}
      />

      <div className={footerClass}>
        <span className={counterClass}>{body.length} characters</span>

        <div className={editFooterClass}>
          <Button
            variant="secondary"
            size="sm"
            onClick={onCancel}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button size="sm" onClick={submitReply} disabled={submitDisabled}>
            {submitButtonLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

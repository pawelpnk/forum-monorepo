import type { ApiError } from '@forum/shared';
import { useEmojiTextarea } from '../../hooks/ui/emoji/useEmojiTextarea';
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
  body: string;
  error: ApiError | null;
  images?: File[];
  isPending: boolean;
  loungePostId: number;
  onBodyChange: (body: string) => void;
  onCancel: () => void;
  onImagesChange?: (images: File[]) => void;
  onSubmit: () => void;
};

const maxLoungeReplyImages = 5;

export function LoungeReplyForm({
  body,
  error,
  images = [],
  isPending,
  loungePostId,
  onBodyChange,
  onCancel,
  onImagesChange = () => {},
  onSubmit,
}: Props) {
  const inputId = `lounge-reply-${loungePostId}-images`;
  const { textareaRef, insertEmoji } = useEmojiTextarea({
    value: body,
    onChange: onBodyChange,
  });

  return (
    <div className={replyFormClass}>
      {error && <ErrorState error={error} />}

      <Textarea
        ref={textareaRef}
        aria-label={`Reply to lounge post ${loungePostId}`}
        value={body}
        onChange={(event) => onBodyChange(event.target.value)}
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
        onFilesChange={onImagesChange}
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
          <Button
            size="sm"
            onClick={onSubmit}
            disabled={isPending || body.trim().length === 0}
          >
            {isPending ? 'Replying...' : 'Post reply'}
          </Button>
        </div>
      </div>
    </div>
  );
}

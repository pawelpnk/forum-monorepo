import type { ApiError } from '@forum/shared';
import { useEmojiTextarea } from '../../hooks/ui/emoji/useEmojiTextarea';
import { Card } from '../../ui/primitives/card/Card';
import { Button } from '../../ui/primitives/button/Button';
import { Textarea } from '../../ui/primitives/textarea/Textarea';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { ImageUploadInput } from '../../ui/media/ImageUploadInput';
import { EmojiPickerButton } from '../../ui/emoji/EmojiPickerButton';
import { PollFormFields } from '../polls/PollFormFields';
import {
  emptyPollFormValue,
  pollFormIsValid,
  type PollFormValue,
} from '../../utils/polls/pollForm';

type Props = {
  body: string;
  error: ApiError | null;
  isAuthenticated: boolean;
  isPending: boolean;
  images?: File[];
  poll?: PollFormValue;
  onBodyChange: (body: string) => void;
  onImagesChange?: (images: File[]) => void;
  onPollChange?: (poll: PollFormValue) => void;
  onSubmit: () => void;
};

const formCardClass = 'mt-6 p-5';

const formClass = 'space-y-4';

const footerClass = 'flex items-center justify-between gap-3';

const counterClass = 'text-xs text-zinc-500 dark:text-zinc-500';

const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';
const textareaActionsClass = 'flex items-center justify-end';
const imageInputId = 'lounge-post-images';
const maxLoungePostImages = 5;

export function LoungePostForm({
  body,
  error,
  isAuthenticated,
  isPending,
  images = [],
  poll = emptyPollFormValue,
  onBodyChange,
  onImagesChange = () => {},
  onPollChange = () => {},
  onSubmit,
}: Props) {
  const { textareaRef, insertEmoji } = useEmojiTextarea({
    value: body,
    onChange: onBodyChange,
  });

  if (!isAuthenticated) {
    return (
      <Card className={formCardClass}>
        <p className={subtitleClass}>Sign in to create a lounge post.</p>
      </Card>
    );
  }

  return (
    <Card className={formCardClass}>
      <div className={formClass}>
        {error && <ErrorState error={error} />}

        <Textarea
          ref={textareaRef}
          aria-label="Create lounge post"
          value={body}
          onChange={(event) => onBodyChange(event.target.value)}
          disabled={isPending}
          placeholder="Start a lounge post..."
        />

        <div className={textareaActionsClass}>
          <EmojiPickerButton disabled={isPending} onEmojiSelect={insertEmoji} />
        </div>

        <ImageUploadInput
          files={images}
          inputId={imageInputId}
          maxCount={maxLoungePostImages}
          disabled={isPending}
          onFilesChange={onImagesChange}
        />

        <PollFormFields
          value={poll}
          disabled={isPending}
          onChange={onPollChange}
        />

        <div className={footerClass}>
          <span className={counterClass}>{body.length} characters</span>

          <Button
            onClick={onSubmit}
            disabled={
              isPending || body.trim().length === 0 || !pollFormIsValid(poll)
            }
          >
            {isPending ? 'Posting...' : 'Post'}
          </Button>
        </div>
      </div>
    </Card>
  );
}

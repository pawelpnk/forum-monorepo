import { useState, type ChangeEvent } from 'react';
import { useEmojiTextarea } from '../../hooks/ui/emoji/useEmojiTextarea';
import { useCreateLoungePost } from '../../hooks/queries/lounge/useCreateLoungePost';
import { useAuthAccess } from '../../ui/auth/useAuthAccess';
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
  pollParamsFromForm,
  type PollFormValue,
} from '../../utils/polls/pollForm';
import {
  formCardClass,
  formClass,
  footerClass,
  counterClass,
  subtitleClass,
  textareaActionsClass,
} from '../../styles/lounge/LoungePostForm';

const IMAGE_INPUT_ID = 'lounge-post-images';
const MAX_LOUNGE_POST_IMAGES = 5;
const SIGN_IN_TO_CREATE_POST_MESSAGE = 'Sign in to create a lounge post.';
const CREATE_LOUNGE_POST_LABEL = 'Create lounge post';
const LOUNGE_POST_PLACEHOLDER = 'Start a lounge post...';
const POSTING_LABEL = 'Posting...';
const POST_LABEL = 'Post';

export function LoungePostForm() {
  const { isAuthenticated } = useAuthAccess();
  const createPost = useCreateLoungePost();
  const [body, setBody] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const [poll, setPoll] = useState<PollFormValue>(emptyPollFormValue);
  const { textareaRef, insertEmoji } = useEmojiTextarea({
    value: body,
    onChange: setBody,
  });
  const isPending = createPost.isPending;
  const error = createPost.error;
  const characterCountLabel = `${body.length} characters`;
  const submitDisabled =
    isPending || body.trim().length === 0 || !pollFormIsValid(poll);
  const submitButtonLabel = isPending ? POSTING_LABEL : POST_LABEL;

  function submitPost() {
    const pollParams = pollParamsFromForm(poll);
    const hasImages = images.length > 0;
    const hasPoll = Boolean(pollParams);
    const shouldSubmitStructuredPayload = hasImages || hasPoll;
    const payload = shouldSubmitStructuredPayload
      ? { body, images, poll: pollParams }
      : body;

    createPost.mutate(payload, {
      onSuccess: () => {
        setBody('');
        setImages([]);
        setPoll(emptyPollFormValue);
      },
    });
  }

  function changeBody(event: ChangeEvent<HTMLTextAreaElement>) {
    setBody(event.target.value);
  }

  if (!isAuthenticated) {
    return (
      <Card className={formCardClass}>
        <p className={subtitleClass}>{SIGN_IN_TO_CREATE_POST_MESSAGE}</p>
      </Card>
    );
  }

  return (
    <Card className={formCardClass}>
      <div className={formClass}>
        {error && <ErrorState error={error} />}

        <Textarea
          ref={textareaRef}
          aria-label={CREATE_LOUNGE_POST_LABEL}
          value={body}
          onChange={changeBody}
          disabled={isPending}
          placeholder={LOUNGE_POST_PLACEHOLDER}
        />

        <div className={textareaActionsClass}>
          <EmojiPickerButton disabled={isPending} onEmojiSelect={insertEmoji} />
        </div>

        <ImageUploadInput
          files={images}
          inputId={IMAGE_INPUT_ID}
          maxCount={MAX_LOUNGE_POST_IMAGES}
          disabled={isPending}
          onFilesChange={setImages}
        />

        <PollFormFields value={poll} disabled={isPending} onChange={setPoll} />

        <div className={footerClass}>
          <span className={counterClass}>{characterCountLabel}</span>

          <Button onClick={submitPost} disabled={submitDisabled}>
            {submitButtonLabel}
          </Button>
        </div>
      </div>
    </Card>
  );
}

import { useState, type ChangeEvent } from 'react';
import { useCreatePost } from '../../hooks/queries/posts/useCreatePost';
import { useEmojiTextarea } from '../../hooks/ui/emoji/useEmojiTextarea';
import { EmojiPickerButton } from '../../ui/emoji/EmojiPickerButton';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { ImageUploadInput } from '../../ui/media/ImageUploadInput';
import { Button } from '../../ui/primitives/button/Button';
import { Textarea } from '../../ui/primitives/textarea/Textarea';
import {
  containerClass,
  footerClass,
  counterClass,
  textareaActionsClass,
} from '../../styles/posts/NewPostForm';

type Props = {
  topicId: number;
};

const IMAGE_INPUT_ID = 'new-post-images';
const MAX_POST_IMAGES = 5;
const RESPONSE_PLACEHOLDER = 'Write your response…';
const ADDING_POST_LABEL = 'Adding…';
const ADD_POST_LABEL = 'Add post';

export function NewPostForm({ topicId }: Props) {
  const [body, setBody] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const create = useCreatePost(topicId);
  const { textareaRef, insertEmoji } = useEmojiTextarea({
    value: body,
    onChange: setBody,
  });
  const characterCountLabel = `${body.length} characters`;
  const submitDisabled = create.isPending || body.trim().length === 0;
  const submitLabel = create.isPending ? ADDING_POST_LABEL : ADD_POST_LABEL;

  function submitPost() {
    create.mutate(images.length > 0 ? { body, images } : body, {
      onSuccess: () => {
        setBody('');
        setImages([]);
      },
    });
  }

  function changeBody(event: ChangeEvent<HTMLTextAreaElement>) {
    setBody(event.target.value);
  }

  return (
    <div className={containerClass}>
      {create.error && <ErrorState error={create.error} />}

      <div>
        <Textarea
          ref={textareaRef}
          value={body}
          onChange={changeBody}
          disabled={create.isPending}
          placeholder={RESPONSE_PLACEHOLDER}
        />
      </div>

      <div className={textareaActionsClass}>
        <EmojiPickerButton
          disabled={create.isPending}
          onEmojiSelect={insertEmoji}
        />
      </div>

      <ImageUploadInput
        files={images}
        inputId={IMAGE_INPUT_ID}
        maxCount={MAX_POST_IMAGES}
        disabled={create.isPending}
        onFilesChange={setImages}
      />

      <div className={footerClass}>
        <span className={counterClass}>{characterCountLabel}</span>

        <Button disabled={submitDisabled} onClick={submitPost}>
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}

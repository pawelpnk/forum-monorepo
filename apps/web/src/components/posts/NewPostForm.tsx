import { useState } from 'react';
import { useCreatePost } from '../../hooks/queries/posts/useCreatePost';
import { useEmojiTextarea } from '../../hooks/ui/emoji/useEmojiTextarea';
import { EmojiPickerButton } from '../../ui/emoji/EmojiPickerButton';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { ImageUploadInput } from '../../ui/media/ImageUploadInput';
import { Button } from '../../ui/primitives/button/Button';
import { Textarea } from '../../ui/primitives/textarea/Textarea';

type Props = {
  topicId: number;
};

const containerClass = 'space-y-4';

const footerClass = 'flex items-center justify-between';

const counterClass = 'text-xs text-zinc-500 dark:text-zinc-500';
const textareaActionsClass = 'flex items-center justify-end';
const imageInputId = 'new-post-images';
const maxPostImages = 5;

export function NewPostForm({ topicId }: Props) {
  const [body, setBody] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const create = useCreatePost(topicId);
  const { textareaRef, insertEmoji } = useEmojiTextarea({
    value: body,
    onChange: setBody,
  });

  function submitPost() {
    create.mutate(images.length > 0 ? { body, images } : body, {
      onSuccess: () => {
        setBody('');
        setImages([]);
      },
    });
  }

  return (
    <div className={containerClass}>
      {create.error && <ErrorState error={create.error} />}

      <div>
        <Textarea
          ref={textareaRef}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          disabled={create.isPending}
          placeholder="Write your response…"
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
        inputId={imageInputId}
        maxCount={maxPostImages}
        disabled={create.isPending}
        onFilesChange={setImages}
      />

      <div className={footerClass}>
        <span className={counterClass}>{body.length} characters</span>

        <Button
          disabled={create.isPending || body.trim().length === 0}
          onClick={submitPost}
        >
          {create.isPending ? 'Adding…' : 'Add post'}
        </Button>
      </div>
    </div>
  );
}

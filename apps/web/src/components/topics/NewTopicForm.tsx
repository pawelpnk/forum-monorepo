import { useState } from 'react';
import { useCreateTopic } from '../../hooks/queries/topics/useCreateTopic';
import { useEmojiTextarea } from '../../hooks/ui/emoji/useEmojiTextarea';
import { EmojiPickerButton } from '../../ui/emoji/EmojiPickerButton';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Button } from '../../ui/primitives/button/Button';
import { Input } from '../../ui/primitives/input/Input';
import { Textarea } from '../../ui/primitives/textarea/Textarea';
import { PollFormFields } from '../polls/PollFormFields';
import {
  emptyPollFormValue,
  pollFormIsValid,
  pollParamsFromForm,
  type PollFormValue,
} from '../../utils/polls/pollForm';

type Props = {
  categoryId: number;
};

const containerClass = 'space-y-4';

const errorWrapperClass = 'mb-4';

const formClass = 'space-y-4';

const inputWrapperClass = 'space-y-4';

const footerClass = 'flex items-center justify-between gap-3';

const counterClass = 'text-xs text-zinc-500 dark:text-zinc-500';
const textareaActionsClass = 'flex items-center justify-end';

export function NewTopicForm({ categoryId }: Props) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [poll, setPoll] = useState<PollFormValue>(emptyPollFormValue);
  const createTopic = useCreateTopic(categoryId);
  const { textareaRef, insertEmoji } = useEmojiTextarea({
    value: body,
    onChange: setBody,
  });

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const pollParams = pollParamsFromForm(poll);

    createTopic.mutate(
      {
        topic: {
          title,
          body,
          ...(pollParams ? { poll: pollParams } : {}),
        },
      },
      {
        onSuccess: () => {
          setTitle('');
          setBody('');
          setPoll(emptyPollFormValue);
        },
      },
    );
  }

  return (
    <div className={containerClass}>
      {createTopic.error && (
        <div className={errorWrapperClass}>
          <ErrorState error={createTopic.error} />
        </div>
      )}

      <form onSubmit={handleSubmit} className={formClass}>
        <div className={inputWrapperClass}>
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            disabled={createTopic.isPending}
            placeholder="Start a new topic..."
          />
        </div>

        <div>
          <Textarea
            ref={textareaRef}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            disabled={createTopic.isPending}
            placeholder="Write the first post..."
          />
        </div>

        <div className={textareaActionsClass}>
          <EmojiPickerButton
            disabled={createTopic.isPending}
            onEmojiSelect={insertEmoji}
          />
        </div>

        <PollFormFields
          value={poll}
          disabled={createTopic.isPending}
          onChange={setPoll}
        />

        <div className={footerClass}>
          <span className={counterClass}>{body.length} characters</span>

          <Button
            type="submit"
            disabled={
              createTopic.isPending ||
              title.trim().length === 0 ||
              body.trim().length === 0 ||
              !pollFormIsValid(poll)
            }
          >
            {createTopic.isPending ? 'Creating...' : 'Create topic'}
          </Button>
        </div>
      </form>
    </div>
  );
}

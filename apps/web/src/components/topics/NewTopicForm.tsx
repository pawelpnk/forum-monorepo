import { useState, type ChangeEvent, type FormEvent } from 'react';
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
import {
  containerClass,
  errorWrapperClass,
  formClass,
  inputWrapperClass,
  footerClass,
  counterClass,
  textareaActionsClass,
} from '../../styles/topics/NewTopicForm';

type Props = {
  categoryId: number;
};

const TITLE_PLACEHOLDER = 'Start a new topic...';
const BODY_PLACEHOLDER = 'Write the first post...';
const CREATING_TOPIC_LABEL = 'Creating...';
const CREATE_TOPIC_LABEL = 'Create topic';

export function NewTopicForm({ categoryId }: Props) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [poll, setPoll] = useState<PollFormValue>(emptyPollFormValue);
  const createTopic = useCreateTopic(categoryId);
  const { textareaRef, insertEmoji } = useEmojiTextarea({
    value: body,
    onChange: setBody,
  });
  const isCreatingTopic = createTopic.isPending;
  const trimmedTitle = title.trim();
  const trimmedBody = body.trim();
  const hasTitle = trimmedTitle.length > 0;
  const hasBody = trimmedBody.length > 0;
  const pollValid = pollFormIsValid(poll);
  const submitDisabled = isCreatingTopic || !hasTitle || !hasBody || !pollValid;
  const submitLabel = isCreatingTopic
    ? CREATING_TOPIC_LABEL
    : CREATE_TOPIC_LABEL;
  const characterCountLabel = `${body.length} characters`;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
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

  function changeTitle(event: ChangeEvent<HTMLInputElement>) {
    setTitle(event.target.value);
  }

  function changeBody(event: ChangeEvent<HTMLTextAreaElement>) {
    setBody(event.target.value);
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
            onChange={changeTitle}
            disabled={isCreatingTopic}
            placeholder={TITLE_PLACEHOLDER}
          />
        </div>

        <div>
          <Textarea
            ref={textareaRef}
            value={body}
            onChange={changeBody}
            disabled={isCreatingTopic}
            placeholder={BODY_PLACEHOLDER}
          />
        </div>

        <div className={textareaActionsClass}>
          <EmojiPickerButton
            disabled={isCreatingTopic}
            onEmojiSelect={insertEmoji}
          />
        </div>

        <PollFormFields
          value={poll}
          disabled={isCreatingTopic}
          onChange={setPoll}
        />

        <div className={footerClass}>
          <span className={counterClass}>{characterCountLabel}</span>

          <Button type="submit" disabled={submitDisabled}>
            {submitLabel}
          </Button>
        </div>
      </form>
    </div>
  );
}

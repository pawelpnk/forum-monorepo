import { useState } from 'react';
import { useCreateTopic } from '../../hooks/queries/topics/useCreateTopic';
import { toUiError } from '../../helpers/errors';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Button } from '../../ui/primitives/button/Button';
import { Input } from '../../ui/primitives/input/Input';

type Props = {
  categoryId: number;
};

const containerClass = 'space-y-4';

const errorWrapperClass = 'mb-4';

const formClass = 'flex gap-3';

const inputWrapperClass = 'flex-1';

export function NewTopicForm({ categoryId }: Props) {
  const [title, setTitle] = useState('');
  const createTopic = useCreateTopic(categoryId);

  const uiError = createTopic.error ? toUiError(createTopic.error) : null;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    createTopic.mutate(
      {
        topic: {
          title,
        },
      },
      {
        onSuccess: () => setTitle(''),
      },
    );
  }

  return (
    <div className={containerClass}>
      {uiError && (
        <div className={errorWrapperClass}>
          <ErrorState error={uiError} />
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

        <Button
          type="submit"
          disabled={createTopic.isPending || title.trim().length === 0}
        >
          {createTopic.isPending ? 'Creating...' : 'Create topic'}
        </Button>
      </form>
    </div>
  );
}

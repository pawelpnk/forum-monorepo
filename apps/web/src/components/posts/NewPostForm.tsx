import { useState } from 'react';
import { useCreatePost } from '../../hooks/queries/posts/useCreatePost';
import { toUiError } from '../../helpers/errors';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { Button } from '../../ui/primitives/button/Button';
import { Textarea } from '../../ui/primitives/textarea/Textarea';

type Props = {
  topicId: number;
};

const containerClass = 'space-y-4';

const footerClass = 'flex items-center justify-between';

const counterClass = 'text-xs text-zinc-500 dark:text-zinc-500';

export function NewPostForm({ topicId }: Props) {
  const [body, setBody] = useState('');
  const create = useCreatePost(topicId);

  const uiError = create.error ? toUiError(create.error) : null;

  return (
    <div className={containerClass}>
      {uiError && <ErrorState error={uiError} />}

      <div>
        <Textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          disabled={create.isPending}
          placeholder="Write your response…"
        />
      </div>

      <div className={footerClass}>
        <span className={counterClass}>
          {body.length} characters
        </span>

        <Button
          disabled={create.isPending || body.trim().length === 0}
          onClick={() =>
            create.mutate(body, {
              onSuccess: () => setBody(''),
            })
          }
        >
          {create.isPending ? 'Adding…' : 'Add post'}
        </Button>
      </div>
    </div>
  );
}

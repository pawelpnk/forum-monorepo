import { useState } from 'react';
import { useCreatePost } from '../../hooks/queries/posts/useCreatePost';
import { toUiError } from '../../helpers/errors';
import { ErrorState } from '../../ui/ErrorState';


type Props = {
  topicId: number;
};

export function NewPostForm({ topicId }: Props) {
  const [body, setBody] = useState('');
  const create = useCreatePost(topicId);

  const uiError = create.error ? toUiError(create.error) : null;

  return (
    <div>
      {uiError && <ErrorState error={uiError} />}

      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        disabled={create.isPending}
        placeholder="Napisz odpowiedź…"
      />

      <button
        type="button"
        disabled={create.isPending || body.trim().length === 0}
        onClick={() =>
          create.mutate(body, {
            onSuccess: () => setBody(''),
          })
        }
      >
        {create.isPending ? 'Dodawanie…' : 'Dodaj post'}
      </button>
    </div>
  );
}

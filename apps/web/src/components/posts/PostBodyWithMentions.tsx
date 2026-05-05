import type { MentionedUser } from '@forum/shared';
import { splitPostBodyWithMentions } from '../../utils/mentions/splitPostBodyWithMentions';

type Props = {
  body: string;
  mentionedUsers: MentionedUser[];
};

const bodyClass =
  'whitespace-pre-wrap text-sm leading-7 text-zinc-800 dark:text-zinc-200';

const mentionClass = 'font-medium text-sky-700 dark:text-sky-300';

export function PostBodyWithMentions({ body, mentionedUsers }: Props) {
  const parts = splitPostBodyWithMentions(body, mentionedUsers);

  return (
    <div className={bodyClass}>
      {parts.map((part, index) =>
        part.isMention ? (
          <span key={`${part.text}-${index}`} className={mentionClass}>
            {part.text}
          </span>
        ) : (
          <span key={`${part.text}-${index}`}>{part.text}</span>
        ),
      )}
    </div>
  );
}

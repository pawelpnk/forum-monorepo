import { Link } from '@tanstack/react-router';
import type { MentionedUser } from '@forum/shared';
import { splitPostBodyWithMentions } from '../../utils/mentions/splitPostBodyWithMentions';
import { bodyClass, mentionClass } from '../../styles/posts/BodyWithMentions';

type Props = {
  body: string;
  mentionedUsers: MentionedUser[];
};

export function BodyWithMentions({ body, mentionedUsers }: Props) {
  const parts = splitPostBodyWithMentions(body, mentionedUsers);

  return (
    <div className={bodyClass}>
      {parts.map((part, index) =>
        part.isMention ? (
          <Link
            key={`${part.text}-${index}`}
            to="/users/$username"
            params={{ username: part.text.slice(1) }}
            className={mentionClass}
          >
            {part.text}
          </Link>
        ) : (
          <span key={`${part.text}-${index}`}>{part.text}</span>
        ),
      )}
    </div>
  );
}

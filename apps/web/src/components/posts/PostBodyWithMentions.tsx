import type { MentionedUser } from '@forum/shared';

type Props = {
  body: string;
  mentionedUsers: MentionedUser[];
};

const bodyClass =
  'whitespace-pre-wrap text-sm leading-7 text-zinc-800 dark:text-zinc-200';

const mentionClass = 'font-medium text-sky-700 dark:text-sky-300';

const mentionPattern = /@([A-Za-z0-9_]+)/g;

export function PostBodyWithMentions({ body, mentionedUsers }: Props) {
  const mentionedUsernames = new Set(
    mentionedUsers.map((mentionedUser) => mentionedUser.username),
  );
  const parts: Array<{ text: string; isMention: boolean }> = [];
  let lastIndex = 0;

  for (const match of body.matchAll(mentionPattern)) {
    const fullMatch = match[0];
    const username = match[1];
    const startIndex = match.index ?? 0;
    const endIndex = startIndex + fullMatch.length;
    const isMention = mentionedUsernames.has(username);

    if (startIndex > lastIndex) {
      parts.push({
        text: body.slice(lastIndex, startIndex),
        isMention: false,
      });
    }

    parts.push({
      text: fullMatch,
      isMention,
    });

    lastIndex = endIndex;
  }

  if (lastIndex < body.length) {
    parts.push({
      text: body.slice(lastIndex),
      isMention: false,
    });
  }

  if (parts.length === 0) {
    parts.push({ text: body, isMention: false });
  }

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

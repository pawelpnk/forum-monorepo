import type { MentionedUser } from '@forum/shared';

export type MentionPart = {
  text: string;
  isMention: boolean;
};

const mentionPattern = /@([A-Za-z0-9_]+)/g;

export function splitPostBodyWithMentions(
  body: string,
  mentionedUsers: MentionedUser[],
): MentionPart[] {
  const mentionedUsernames = new Set(
    mentionedUsers.map((mentionedUser) => mentionedUser.username),
  );
  const parts: MentionPart[] = [];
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

  return parts;
}

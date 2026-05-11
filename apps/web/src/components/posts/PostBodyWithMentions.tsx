import type { MentionedUser } from '@forum/shared';
import { BodyWithMentions } from './BodyWithMentions';

type Props = {
  body: string;
  mentionedUsers: MentionedUser[];
};

export function PostBodyWithMentions({ body, mentionedUsers }: Props) {
  return <BodyWithMentions body={body} mentionedUsers={mentionedUsers} />;
}

import type { LoungePost } from '@forum/shared';
import { BodyWithMentions } from '../posts/BodyWithMentions';
import { ImageGrid } from '../../ui/media/ImageGrid';
import { PollView } from '../polls/PollView';

type Props = {
  post: LoungePost;
};

export function LoungePostContent({ post }: Props) {
  return (
    <>
      <BodyWithMentions
        body={post.body}
        mentionedUsers={post.mentioned_users}
      />
      <ImageGrid images={post.images ?? []} />
      {post.poll && <PollView poll={post.poll} />}
    </>
  );
}

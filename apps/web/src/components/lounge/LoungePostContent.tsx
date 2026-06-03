import type { ApiError, LoungePost, ReactionKind } from '@forum/shared';
import { BodyWithMentions } from '../posts/BodyWithMentions';
import { ImageGrid } from '../../ui/media/ImageGrid';
import { LoungeReactionControls } from './LoungeReactionControls';
import { LoungePostReactionDetailsModal } from './LoungePostReactionDetailsModal';
import { LoungeAuthor } from './LoungeAuthor';
import { PollView } from '../polls/PollView';

type Props = {
  error: ApiError | null;
  isPending: boolean;
  post: LoungePost;
  onToggleReaction: (loungePostId: number, kind: ReactionKind) => void;
};

const postHeaderClass = 'mb-3 flex items-center justify-between gap-3';

const metaClass = 'mt-3 text-xs text-zinc-500 dark:text-zinc-500';

export function LoungePostContent({
  error,
  isPending,
  post,
  onToggleReaction,
}: Props) {
  return (
    <>
      <div className={postHeaderClass}>
        <LoungeAuthor author={post.author} />
      </div>

      <BodyWithMentions
        body={post.body}
        mentionedUsers={post.mentioned_users}
      />
      <ImageGrid images={post.images ?? []} />
      {post.poll && <PollView poll={post.poll} />}

      <div className={metaClass}>Lounge post #{post.id}</div>

      <LoungeReactionControls
        label="lounge post"
        reactionScore={post.reaction_score}
        myReaction={post.my_reaction}
        canReact={post.can_react}
        isPending={isPending}
        error={error}
        onReact={(kind) => onToggleReaction(post.id, kind)}
        renderDetailsModal={(modalProps) => (
          <LoungePostReactionDetailsModal
            loungePostId={post.id}
            {...modalProps}
          />
        )}
      />
    </>
  );
}

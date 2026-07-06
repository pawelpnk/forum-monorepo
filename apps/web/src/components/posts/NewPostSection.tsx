import { Card } from '../../ui/primitives/card/Card';
import { NewPostForm } from './NewPostForm';
import {
  replyHeaderClass,
  replyTitleClass,
  replySubtitleClass,
} from '../../styles/posts/NewPostSection';

type Props = {
  isAuthenticated: boolean;
  topicId: number;
};

export function NewPostSection({ isAuthenticated, topicId }: Props) {
  if (!isAuthenticated) {
    return (
      <Card className="mt-8 p-5">
        <p className={replySubtitleClass}>Sign in to add a reply.</p>
      </Card>
    );
  }

  return (
    <Card className="mt-8 p-5">
      <div className={replyHeaderClass}>
        <h2 className={replyTitleClass}>Add a reply</h2>
        <p className={replySubtitleClass}>
          Join the conversation and post your response.
        </p>
      </div>

      <NewPostForm topicId={topicId} />
    </Card>
  );
}

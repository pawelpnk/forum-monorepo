import { Card } from '../../ui/primitives/card/Card';
import { NewPostForm } from './NewPostForm';
import {
  replyCardClass,
  replyHeaderClass,
  replyTitleClass,
  replySubtitleClass,
} from '../../styles/posts/NewPostSection';

type Props = {
  isAuthenticated: boolean;
  topicId: number;
};

const SIGN_IN_TO_REPLY_MESSAGE = 'Sign in to add a reply.';
const ADD_REPLY_TITLE = 'Add a reply';
const ADD_REPLY_SUBTITLE = 'Join the conversation and post your response.';

export function NewPostSection({ isAuthenticated, topicId }: Props) {
  if (!isAuthenticated) {
    return (
      <Card className={replyCardClass}>
        <p className={replySubtitleClass}>{SIGN_IN_TO_REPLY_MESSAGE}</p>
      </Card>
    );
  }

  return (
    <Card className={replyCardClass}>
      <div className={replyHeaderClass}>
        <h2 className={replyTitleClass}>{ADD_REPLY_TITLE}</h2>
        <p className={replySubtitleClass}>{ADD_REPLY_SUBTITLE}</p>
      </div>

      <NewPostForm topicId={topicId} />
    </Card>
  );
}

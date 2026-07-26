import { useState } from 'react';
import type { LoungePost } from '@forum/shared';
import { Button } from '../../ui/primitives/button/Button';
import { useLoungeSubscriptionSeen } from '../../hooks/ui/lounge/useLoungeSubscriptionSeen';
import { repliesToggleLabel } from '../../utils/lounge/repliesToggleLabel';
import { LoungeRepliesList } from './LoungeRepliesList';
import { LoungeReplyForm } from './LoungeReplyForm';
import {
  repliesClass,
  repliesTitleClass,
  repliesHeaderClass,
  repliesHeaderActionsClass,
  noticeClass,
} from '../../styles/lounge/LoungePostRepliesSection';

type Props = {
  isAuthenticated: boolean;
  post: LoungePost;
  targetElementId: string | null;
  targetLoungePostId: number | null;
  defaultExpanded?: boolean;
  onTargetHandled: () => void;
};

const REPLY_BUTTON_LABEL = 'Reply';
const SIGN_IN_TO_REPLY_MESSAGE = 'Sign in to reply.';

export function LoungePostRepliesSection({
  isAuthenticated,
  post,
  targetElementId,
  targetLoungePostId,
  defaultExpanded = false,
  onTargetHandled,
}: Props) {
  const [repliesExpanded, setRepliesExpanded] = useState(defaultExpanded);
  const [isReplying, setIsReplying] = useState(false);

  const loungePostId = post.id;
  const repliesCount = post.replies_count;
  const subscribed = post.subscribed;
  const targetIsReply = targetElementId?.startsWith('lounge-reply-') ?? false;
  const shouldExpandReplies =
    targetIsReply && targetLoungePostId === loungePostId;
  const areRepliesExpanded = repliesExpanded || shouldExpandReplies;
  const showToggleRepliesButton = repliesCount > 0 || areRepliesExpanded;
  const showReplyButton = isAuthenticated && !isReplying;
  const showReplyForm = isAuthenticated && isReplying;
  const showSignInNotice = !isAuthenticated;
  const toggleRepliesLabel = repliesToggleLabel(
    repliesCount,
    areRepliesExpanded,
  );

  useLoungeSubscriptionSeen({
    isAuthenticated,
    loungePostId,
    repliesExpanded: areRepliesExpanded,
    subscribed,
  });

  function startReplying() {
    setIsReplying(true);
  }

  function cancelReply() {
    setIsReplying(false);
  }

  function handleReplyCreated() {
    setIsReplying(false);
    setRepliesExpanded(true);
  }

  function toggleRepliesExpanded() {
    setRepliesExpanded((current) => !current);
  }

  return (
    <div className={repliesClass}>
      <div className={repliesHeaderClass}>
        <h2 className={repliesTitleClass}>Replies ({repliesCount})</h2>

        <div className={repliesHeaderActionsClass}>
          {showToggleRepliesButton && (
            <Button
              variant="secondary"
              size="sm"
              onClick={toggleRepliesExpanded}
            >
              {toggleRepliesLabel}
            </Button>
          )}

          {showReplyButton && (
            <Button variant="secondary" size="sm" onClick={startReplying}>
              {REPLY_BUTTON_LABEL}
            </Button>
          )}
        </div>
      </div>

      <LoungeRepliesList
        expanded={areRepliesExpanded}
        post={post}
        targetElementId={targetElementId}
        onTargetHandled={onTargetHandled}
      />

      {showReplyForm && (
        <LoungeReplyForm
          loungePostId={loungePostId}
          onCancel={cancelReply}
          onCreated={handleReplyCreated}
        />
      )}

      {showSignInNotice && (
        <div className={noticeClass}>{SIGN_IN_TO_REPLY_MESSAGE}</div>
      )}
    </div>
  );
}

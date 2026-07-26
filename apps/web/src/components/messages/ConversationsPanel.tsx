import type { ApiError, Conversation } from '@forum/shared';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { ConversationList } from './ConversationList';
import {
  panelClass,
  panelTitleClass,
  loadingClass,
  panelContentClass,
} from '../../styles/messages/ConversationsPanel';

type Props = {
  conversations: Conversation[];
  activeConversationId: number | null;
  currentUserId: number | null;
  isLoading: boolean;
  error: ApiError | null;
};

const CONVERSATIONS_TITLE = 'Conversations';
const LOADING_CONVERSATIONS_LABEL = 'Loading conversations...';
const EMPTY_CONVERSATIONS_TITLE = 'No conversations yet.';

export function ConversationsPanel({
  conversations,
  activeConversationId,
  currentUserId,
  isLoading,
  error,
}: Props) {
  const hasError = Boolean(error);
  const hasConversations = conversations.length > 0;
  const showLoading = !hasError && isLoading;
  const showEmpty = !hasError && !isLoading && !hasConversations;
  const showList = !hasError && !isLoading && hasConversations;

  return (
    <div className={panelClass}>
      <h2 className={panelTitleClass}>{CONVERSATIONS_TITLE}</h2>

      {error && <ErrorState error={error} />}

      {showLoading && (
        <p className={loadingClass}>{LOADING_CONVERSATIONS_LABEL}</p>
      )}

      {showEmpty && (
        <div className={panelContentClass}>
          <EmptyState title={EMPTY_CONVERSATIONS_TITLE} />
        </div>
      )}

      {showList && (
        <div className={panelContentClass}>
          <ConversationList
            conversations={conversations}
            activeConversationId={activeConversationId}
            currentUserId={currentUserId}
          />
        </div>
      )}
    </div>
  );
}

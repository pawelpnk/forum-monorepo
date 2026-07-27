import { useNavigate, useParams } from '@tanstack/react-router';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
import { useAuthAccess } from '../../ui/auth/useAuthAccess';
import { useConversations } from '../../hooks/queries/messages/useConversations';
import { conversationIdFromParams } from '../../utils/messages/conversationIdFromParams';
import { joinClasses } from '../../helpers/joinClasses';
import { ConversationsPanel } from './ConversationsPanel';
import { ConversationView } from './ConversationView';
import { CreateConversationPanel } from './CreateConversationPanel';
import {
  pageClass,
  titleClass,
  subtitleClass,
  layoutClass,
  sidebarClass,
  conversationColumnClass,
  hiddenOnMobileHeaderClass,
  activeConversationLayoutClass,
  inactiveConversationLayoutClass,
  hiddenSidebarClass,
  visibleSidebarClass,
  visibleConversationColumnClass,
  inactiveConversationColumnClass,
} from '../../styles/messages/MessagesPage';

const MESSAGES_TITLE = 'Messages';
const MESSAGES_SUBTITLE = 'Direct chats and small room conversations.';

export function MessagesPage() {
  const params = useParams({ strict: false });
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthAccess();
  const conversations = useConversations(isAuthenticated);
  const conversationId = conversationIdFromParams(params);
  const currentUserId = user?.id ?? null;
  const hasActiveConversation = conversationId !== null;
  const conversationsList = conversations.data?.conversations ?? [];
  const canCreateConversation = currentUserId !== null;
  const headerClass = hasActiveConversation
    ? hiddenOnMobileHeaderClass
    : undefined;
  const layoutClasses = joinClasses(
    layoutClass,
    hasActiveConversation
      ? activeConversationLayoutClass
      : inactiveConversationLayoutClass,
  );
  const sidebarClasses = joinClasses(
    sidebarClass,
    hasActiveConversation ? hiddenSidebarClass : visibleSidebarClass,
  );
  const conversationColumnClasses = joinClasses(
    conversationColumnClass,
    hasActiveConversation
      ? visibleConversationColumnClass
      : inactiveConversationColumnClass,
  );

  function backToConversations() {
    void navigate({ to: '/messages' });
  }

  return (
    <AuthenticatedOnly>
      <div className={pageClass}>
        <div className={headerClass}>
          <h1 className={titleClass}>{MESSAGES_TITLE}</h1>
          <p className={subtitleClass}>{MESSAGES_SUBTITLE}</p>
        </div>

        <div className={layoutClasses}>
          <aside className={sidebarClasses}>
            {canCreateConversation && (
              <CreateConversationPanel currentUserId={currentUserId} />
            )}

            <ConversationsPanel
              conversations={conversationsList}
              activeConversationId={conversationId}
              currentUserId={currentUserId}
              isLoading={conversations.isLoading}
              error={conversations.error}
            />
          </aside>

          <section className={conversationColumnClasses}>
            <ConversationView
              conversationId={conversationId}
              currentUserId={currentUserId}
              showBackButton={hasActiveConversation}
              onBack={backToConversations}
            />
          </section>
        </div>
      </div>
    </AuthenticatedOnly>
  );
}

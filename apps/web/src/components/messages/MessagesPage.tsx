import { useNavigate, useParams } from '@tanstack/react-router';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
import { useAuth } from '../../ui/auth/useAuth';
import { useConversations } from '../../hooks/queries/messages/useConversations';
import { conversationIdFromParams } from '../../utils/messages/conversationIdFromParams';
import { joinClasses } from '../../helpers/joinClasses';
import { ConversationsPanel } from './ConversationsPanel';
import { ConversationView } from './ConversationView';
import { CreateConversationPanel } from './CreateConversationPanel';

const pageClass =
  'mx-auto flex h-[calc(100vh-8.5rem)] min-h-0 w-full max-w-6xl flex-col';
const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';
const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';
const layoutClass =
  'grid min-h-0 flex-1 gap-6 overflow-hidden lg:grid-cols-[minmax(280px,340px)_minmax(0,1fr)]';
const sidebarClass = 'min-h-0 flex-col gap-4 overflow-y-auto lg:flex';
const conversationColumnClass = 'min-h-0 flex-col';

export function MessagesPage() {
  const params = useParams({ strict: false });
  const navigate = useNavigate();
  const { user, status } = useAuth();
  const isAuthenticated = status === 'authenticated';
  const conversations = useConversations(isAuthenticated);
  const conversationId = conversationIdFromParams(params);
  const currentUserId = user?.id ?? null;
  const hasActiveConversation = conversationId !== null;

  function backToConversations() {
    void navigate({ to: '/messages' });
  }

  return (
    <AuthenticatedOnly>
      <div className={pageClass}>
        <div className={hasActiveConversation ? 'hidden lg:block' : undefined}>
          <h1 className={titleClass}>Messages</h1>
          <p className={subtitleClass}>
            Direct chats and small room conversations.
          </p>
        </div>

        <div
          className={joinClasses(
            layoutClass,
            hasActiveConversation ? 'mt-0 lg:mt-6' : 'mt-6',
          )}
        >
          <aside
            className={joinClasses(
              sidebarClass,
              hasActiveConversation ? 'hidden' : 'flex',
            )}
          >
            {currentUserId && (
              <CreateConversationPanel currentUserId={currentUserId} />
            )}

            <ConversationsPanel
              conversations={conversations.data?.conversations ?? []}
              activeConversationId={conversationId}
              currentUserId={currentUserId}
              isLoading={conversations.isLoading}
              error={conversations.error}
            />
          </aside>

          <section
            className={joinClasses(
              conversationColumnClass,
              hasActiveConversation ? 'flex' : 'hidden lg:flex',
            )}
          >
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

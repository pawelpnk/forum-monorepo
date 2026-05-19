import { useParams } from '@tanstack/react-router';
import { AuthenticatedOnly } from '../../ui/auth/AuthenticatedOnly';
import { useAuth } from '../../ui/auth/useAuth';
import { ErrorState } from '../../ui/feedback/ErrorState';
import { EmptyState } from '../../ui/feedback/EmptyState';
import { useConversations } from '../../hooks/queries/messages/useConversations';
import { ConversationList } from './ConversationList';
import { ConversationView } from './ConversationView';
import { CreateConversationPanel } from './CreateConversationPanel';

const pageClass =
  'mx-auto flex h-[calc(100vh-8.5rem)] min-h-0 w-full max-w-6xl flex-col';
const titleClass =
  'text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50';
const subtitleClass = 'mt-2 text-sm text-zinc-600 dark:text-zinc-400';
const layoutClass =
  'mt-6 grid min-h-0 flex-1 gap-6 overflow-hidden lg:grid-cols-[minmax(280px,340px)_minmax(0,1fr)]';
const sidebarClass = 'flex min-h-0 flex-col gap-4 overflow-y-auto';
const panelClass =
  'rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950';
const panelTitleClass = 'text-sm font-semibold text-zinc-950 dark:text-zinc-50';
const loadingClass = 'text-sm text-zinc-500 dark:text-zinc-400';

export function MessagesPage() {
  const params = useParams({ strict: false });
  const { user, status } = useAuth();
  const isAuthenticated = status === 'authenticated';
  const conversations = useConversations(isAuthenticated);
  const conversationId = conversationIdFromParams(params);
  const currentUserId = user?.id ?? null;

  return (
    <AuthenticatedOnly>
      <div className={pageClass}>
        <h1 className={titleClass}>Messages</h1>
        <p className={subtitleClass}>
          Direct chats and small room conversations.
        </p>

        <div className={layoutClass}>
          <aside className={sidebarClass}>
            {currentUserId && (
              <CreateConversationPanel currentUserId={currentUserId} />
            )}

            <div className={panelClass}>
              <h2 className={panelTitleClass}>Conversations</h2>

              {conversations.error && (
                <ErrorState error={conversations.error} />
              )}

              {!conversations.error && conversations.isLoading && (
                <p className={loadingClass}>Loading conversations...</p>
              )}

              {!conversations.error &&
                !conversations.isLoading &&
                (conversations.data?.conversations.length ?? 0) === 0 && (
                  <div className="mt-4">
                    <EmptyState title="No conversations yet." />
                  </div>
                )}

              {!conversations.error &&
                !conversations.isLoading &&
                (conversations.data?.conversations.length ?? 0) > 0 && (
                  <div className="mt-4">
                    <ConversationList
                      conversations={conversations.data?.conversations ?? []}
                      activeConversationId={conversationId}
                      currentUserId={currentUserId}
                    />
                  </div>
                )}
            </div>
          </aside>

          <ConversationView
            conversationId={conversationId}
            currentUserId={currentUserId}
          />
        </div>
      </div>
    </AuthenticatedOnly>
  );
}

function conversationIdFromParams(params: Record<string, string | undefined>) {
  const rawValue = params.conversationId;
  if (!rawValue) return null;

  const parsed = Number(rawValue);
  return Number.isFinite(parsed) ? parsed : null;
}

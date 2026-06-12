import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MessagesPage } from './MessagesPage';
import { conversation } from '../../hooks/queries/messages/messageHookTestFixtures';
import { useConversations } from '../../hooks/queries/messages/useConversations';
import { useAuth } from '../../ui/auth/useAuth';

const routerMocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  params: { conversationId: '3' } as Record<string, string | undefined>,
}));

vi.mock('@tanstack/react-router', () => ({
  useParams: () => routerMocks.params,
  useNavigate: () => routerMocks.navigate,
  Link: ({
    children,
    to,
    params,
    className,
  }: {
    children: React.ReactNode;
    to: string;
    params: Record<string, string>;
    className?: string;
  }) => (
    <a
      href={to.replace('$conversationId', params.conversationId)}
      className={className}
    >
      {children}
    </a>
  ),
}));

vi.mock('../../ui/auth/AuthenticatedOnly', () => ({
  AuthenticatedOnly: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('../../ui/auth/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../hooks/queries/messages/useConversations', () => ({
  useConversations: vi.fn(),
}));

vi.mock('./CreateConversationPanel', () => ({
  CreateConversationPanel: () => <div>New conversation panel</div>,
}));

vi.mock('./ConversationView', () => ({
  ConversationView: ({
    conversationId,
    showBackButton,
    onBack,
  }: {
    conversationId: number | null;
    showBackButton?: boolean;
    onBack?: () => void;
  }) => (
    <div>
      <div data-testid="conversation-view">
        Conversation view {conversationId ?? 'none'}
      </div>
      {showBackButton && (
        <button type="button" onClick={onBack}>
          Back to conversations
        </button>
      )}
    </div>
  ),
}));

function conversationsResult(
  overrides: Partial<ReturnType<typeof useConversations>>,
) {
  return {
    data: undefined,
    error: null,
    isLoading: false,
    ...overrides,
  } as ReturnType<typeof useConversations>;
}

describe('MessagesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    routerMocks.params = { conversationId: '3' };
    vi.mocked(useAuth).mockReturnValue({
      status: 'authenticated',
      user: {
        id: 1,
        email: 'alice@example.com',
        username: 'alice',
        role: 'member',
      },
      setSession: vi.fn(),
      setUser: vi.fn(),
      setStatus: vi.fn(),
      clearSession: vi.fn(),
    });
    vi.mocked(useConversations).mockReturnValue(
      conversationsResult({
        data: { conversations: [conversation] },
      }),
    );
  });

  it('renders conversations, unread badge, and active view', () => {
    render(<MessagesPage />);

    expect(
      screen.getByRole('heading', { name: 'Messages' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Direct chats and small room conversations.'),
    ).toBeInTheDocument();
    expect(screen.getByText('New conversation panel')).toBeInTheDocument();
    expect(screen.getByText('bob')).toBeInTheDocument();
    expect(screen.getByText('Conversation view 3')).toBeInTheDocument();
  });

  it('uses a bounded chat layout and hides the sidebar on active mobile routes', async () => {
    const user = userEvent.setup();

    render(<MessagesPage />);

    expect(
      screen.getByRole('heading', { name: 'Messages' }).parentElement
        ?.parentElement,
    ).toHaveClass('h-[calc(100vh-8.5rem)]', 'min-h-0', 'flex-col');
    expect(screen.getByRole('complementary')).toHaveClass(
      'min-h-0',
      'overflow-y-auto',
      'hidden',
      'lg:flex',
    );
    expect(
      screen.getByTestId('conversation-view').closest('section'),
    ).toHaveClass('flex');

    await user.click(
      screen.getByRole('button', { name: 'Back to conversations' }),
    );

    expect(routerMocks.navigate).toHaveBeenCalledWith({ to: '/messages' });
  });

  it('shows the conversation list route without a mobile active conversation', () => {
    routerMocks.params = {};

    render(<MessagesPage />);

    expect(screen.getByText('New conversation panel')).toBeInTheDocument();
    expect(screen.getByText('bob')).toBeInTheDocument();
    expect(screen.getByRole('complementary')).toHaveClass('flex');
    expect(screen.getByRole('complementary')).not.toHaveClass('hidden');
    expect(screen.getByTestId('conversation-view')).toHaveTextContent(
      'Conversation view none',
    );
    expect(
      screen.getByTestId('conversation-view').closest('section'),
    ).toHaveClass('hidden', 'lg:flex');
    expect(
      screen.queryByRole('button', { name: 'Back to conversations' }),
    ).not.toBeInTheDocument();
  });

  it('renders empty state', () => {
    vi.mocked(useConversations).mockReturnValue(
      conversationsResult({
        data: { conversations: [] },
      }),
    );

    render(<MessagesPage />);

    expect(screen.getByText('No conversations yet.')).toBeInTheDocument();
  });

  it('does not enable conversations while auth is bootstrapping', () => {
    vi.mocked(useAuth).mockReturnValue({
      status: 'bootstrapping',
      user: null,
      setSession: vi.fn(),
      setUser: vi.fn(),
      setStatus: vi.fn(),
      clearSession: vi.fn(),
    });

    render(<MessagesPage />);

    expect(useConversations).toHaveBeenCalledWith(false);
  });
});

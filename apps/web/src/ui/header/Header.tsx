import { Link } from '@tanstack/react-router';
import { useAuth } from '../auth/useAuth';
import { useSignOut } from '../../hooks/queries/auth/useSignOut';
import { useConversations } from '../../hooks/queries/messages/useConversations';
import { useAdminReportsPendingCount } from '../../hooks/queries/reports/useAdminReportsPendingCount';
import { useConversationsSocket } from '../../hooks/ui/messages/useConversationsSocket';
import { useTheme } from '../theme/useTheme';
import { Button } from '../primitives/button/Button';
import { NotificationBell } from './NotificationBell';

const headerClass = `sticky top-0 z-40 border-b border-zinc-200/80 bg-zinc-100/90 backdrop-blur
  dark:border-zinc-800/80 dark:bg-zinc-950/90`;

const innerClass =
  'mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8';

const leftClass = 'flex items-center gap-6';

const brandClass = `text-lg font-semibold tracking-tight text-zinc-950 transition 
  hover:text-black dark:text-zinc-50 dark:hover:text-white`;

const navClass =
  'flex items-center gap-4 text-sm text-zinc-500 dark:text-zinc-400';

const navLinkClass = 'transition hover:text-zinc-900 dark:hover:text-zinc-100';

const navBadgeClass =
  'ml-1 inline-flex min-w-5 justify-center rounded-full bg-rose-600 px-1.5 py-0.5 text-[11px] font-semibold text-white';

const rightClass = 'flex items-center gap-3 text-sm';

const secondaryButtonClass = `rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 transition 
  hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800`;

const subtleLinkClass = `rounded-md px-3 py-2 text-zinc-700 transition hover:bg-zinc-200 hover:text-zinc-950 
  dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-100`;

const primaryLinkClass = `rounded-md bg-zinc-950 px-3 py-2 font-medium text-zinc-100 transition hover:bg-black 
  dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white`;

const statusTextClass = 'text-zinc-500 dark:text-zinc-400';

const signedInTextClass = 'hidden text-zinc-500 dark:text-zinc-400 sm:inline';

const usernameClass = 'font-medium text-zinc-900 dark:text-zinc-100';

export function Header() {
  const { user, status } = useAuth();
  const signOut = useSignOut();
  const { theme, toggleTheme } = useTheme();

  const isAuthenticated = status === 'authenticated' && user;
  const isAdmin = isAuthenticated && user.role === 'admin';
  const isBootstrapping = status === 'bootstrapping';
  const conversations = useConversations(Boolean(isAuthenticated));
  const reportCount = useAdminReportsPendingCount(Boolean(isAdmin));
  const pendingReportsCount = reportCount.data?.pending_count ?? 0;
  const chatUnreadTotal =
    conversations.data?.conversations.reduce(
      (total, conversation) => total + conversation.unread_count,
      0,
    ) ?? 0;

  useConversationsSocket();

  const loadingSessionSpan = (
    <span className={statusTextClass}>Loading session...</span>
  );

  const userLoggedOptions = (
    <>
      <span className={signedInTextClass}>
        Signed in as <span className={usernameClass}>{user?.username}</span>
      </span>

      <NotificationBell />

      <Link to="/profile" className={secondaryButtonClass}>
        Profile
      </Link>

      <Button
        variant="secondary"
        size="sm"
        onClick={() => signOut.mutate()}
        disabled={signOut.isPending}
      >
        {signOut.isPending ? 'Signing out...' : 'Sign out'}
      </Button>
    </>
  );

  const userLoggoutOptions = (
    <>
      <Link to="/sign_in" className={subtleLinkClass}>
        Sign in
      </Link>

      <Link to="/sign_up" className={primaryLinkClass}>
        Sign up
      </Link>
    </>
  );

  return (
    <header className={headerClass}>
      <div className={innerClass}>
        <div className={leftClass}>
          <Link to="/categories" className={brandClass}>
            Forum
          </Link>

          <nav className={navClass}>
            <Link to="/categories" className={navLinkClass}>
              Home
            </Link>
            <Link to="/lounge" className={navLinkClass}>
              Lounge
            </Link>
            <Link to="/games" className={navLinkClass}>
              Games
            </Link>
            <Link to="/search" className={navLinkClass}>
              Search
            </Link>
            {isAuthenticated && (
              <>
                <Link
                  to="/messages"
                  className={navLinkClass}
                  aria-label={
                    chatUnreadTotal > 0
                      ? `Messages, ${chatUnreadTotal} unread`
                      : undefined
                  }
                >
                  Messages
                  {chatUnreadTotal > 0 && (
                    <span className={navBadgeClass}>{chatUnreadTotal}</span>
                  )}
                </Link>
                <Link to="/demo-mailbox" className={navLinkClass}>
                  Demo Mailbox
                </Link>
              </>
            )}
            {isAdmin && (
              <>
                <Link to="/admin/users" className={navLinkClass}>
                  Admin
                </Link>
                <Link
                  to="/admin/reports"
                  className={navLinkClass}
                  aria-label={
                    pendingReportsCount > 0
                      ? `Reports, ${pendingReportsCount} pending`
                      : undefined
                  }
                >
                  Reports
                  {pendingReportsCount > 0 && (
                    <span className={navBadgeClass}>{pendingReportsCount}</span>
                  )}
                </Link>
              </>
            )}
          </nav>
        </div>

        <div className={rightClass}>
          <Button variant="secondary" size="sm" onClick={toggleTheme}>
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </Button>

          {isBootstrapping
            ? loadingSessionSpan
            : isAuthenticated
              ? userLoggedOptions
              : userLoggoutOptions}
        </div>
      </div>
    </header>
  );
}

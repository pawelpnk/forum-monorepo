import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useAuth } from '../auth/useAuth';
import { useSignOut } from '../../hooks/queries/auth/useSignOut';
import { useConversations } from '../../hooks/queries/messages/useConversations';
import { useAdminReportsPendingCount } from '../../hooks/queries/reports/useAdminReportsPendingCount';
import { useConversationsSocket } from '../../hooks/ui/messages/useConversationsSocket';
import { useTheme } from '../theme/useTheme';
import { MessageIcon, ThemeIcon } from '../icons';
import { Avatar } from '../media/Avatar';
import { Button } from '../primitives/button/Button';
import { NotificationBell } from './NotificationBell';

const headerClass = `sticky top-0 z-40 border-b border-zinc-200/80 bg-zinc-100/90 backdrop-blur
  dark:border-zinc-800/80 dark:bg-zinc-950/90`;

const innerClass =
  'mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8';

const leftClass = 'flex min-w-0 items-center gap-3 min-[1095px]:gap-6';

const brandClass = `hidden text-lg font-semibold tracking-tight text-zinc-950 transition 
  hover:text-black dark:text-zinc-50 dark:hover:text-white min-[480px]:inline`;

const desktopNavClass =
  'hidden items-center gap-4 text-sm text-zinc-500 dark:text-zinc-400 min-[1095px]:flex';

const navLinkClass = 'transition hover:text-zinc-900 dark:hover:text-zinc-100';

const navBadgeClass =
  'ml-1 inline-flex min-w-5 justify-center rounded-full bg-rose-600 px-1.5 py-0.5 text-[11px] font-semibold text-white';

const mobileMenuButtonClass = `inline-flex shrink-0 items-center rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 transition
  hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 min-[1095px]:hidden`;

const mobileNavClass =
  'mx-auto w-full max-w-6xl border-t border-zinc-200 px-4 py-3 sm:px-6 dark:border-zinc-800 min-[1095px]:hidden';

const mobileNavLinksClass =
  'flex flex-col gap-3 text-sm text-zinc-700 dark:text-zinc-300';

const mobileActionsClass =
  'mt-4 flex flex-col gap-3 border-t border-zinc-200 pt-4 text-sm dark:border-zinc-800';

const rightClass =
  'flex shrink-0 items-center gap-2 text-sm sm:gap-3 [&_a]:whitespace-nowrap [&_button]:whitespace-nowrap';

const compactAuthenticatedActionsClass = 'flex shrink-0 items-center gap-2';

const desktopThemeButtonClass = 'hidden min-[1095px]:block';

const compactIconLinkClass = `relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-zinc-300 bg-white text-zinc-800 transition
  hover:bg-zinc-50 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800`;

const compactBadgeClass =
  'absolute -right-1 -top-1 inline-flex min-w-5 justify-center rounded-full bg-rose-600 px-1.5 py-0.5 text-[11px] font-semibold leading-none text-white';

const notificationWrapperClass = 'shrink-0';

const secondaryButtonClass = `inline-flex items-center justify-center rounded-md border border-zinc-300 bg-white px-3 py-2 text-center text-zinc-900 transition 
  hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800`;

const desktopProfileLinkClass = `box-border hidden h-[38px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm 
  font-medium leading-5 text-zinc-900 transition hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 
  min-[1095px]:inline-flex`;

const desktopProfileAvatarWrapperClass =
  'flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden leading-none';

const desktopProfileAvatarClass = 'max-h-full max-w-full';

const subtleLinkClass = `rounded-md px-3 py-2 text-zinc-700 transition hover:bg-zinc-200 hover:text-zinc-950 
  dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-100`;

const primaryLinkClass = `rounded-md bg-zinc-950 px-3 py-2 font-medium text-zinc-100 transition hover:bg-black 
  dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white`;

const statusTextClass = 'whitespace-nowrap text-zinc-500 dark:text-zinc-400';

const signedInTextClass =
  'max-w-28 truncate whitespace-nowrap text-zinc-500 dark:text-zinc-400 sm:max-w-none';

const usernameClass = 'font-medium text-zinc-900 dark:text-zinc-100';

export function Header() {
  const { user, status } = useAuth();
  const signOut = useSignOut();
  const { theme, toggleTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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

  const themeButtonLabel =
    theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

  const loadingSessionSpan = (
    <span className={statusTextClass}>Loading session...</span>
  );

  const desktopNavigationLinks = (
    <>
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
          <Link to="/files" className={navLinkClass}>
            Files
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
    </>
  );

  const mobileNavigationLinks = (
    <>
      <Link
        to="/categories"
        className={navLinkClass}
        onClick={() => setIsMobileMenuOpen(false)}
      >
        Home
      </Link>
      <Link
        to="/lounge"
        className={navLinkClass}
        onClick={() => setIsMobileMenuOpen(false)}
      >
        Lounge
      </Link>
      <Link
        to="/games"
        className={navLinkClass}
        onClick={() => setIsMobileMenuOpen(false)}
      >
        Games
      </Link>
      <Link
        to="/search"
        className={navLinkClass}
        onClick={() => setIsMobileMenuOpen(false)}
      >
        Search
      </Link>
      {isAuthenticated && (
        <>
          <Link
            to="/files"
            className={navLinkClass}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Files
          </Link>
          <Link
            to="/demo-mailbox"
            className={navLinkClass}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Demo Mailbox
          </Link>
        </>
      )}
      {isAdmin && (
        <>
          <Link
            to="/admin/users"
            className={navLinkClass}
            onClick={() => setIsMobileMenuOpen(false)}
          >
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
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Reports
            {pendingReportsCount > 0 && (
              <span className={navBadgeClass}>{pendingReportsCount}</span>
            )}
          </Link>
        </>
      )}
    </>
  );

  const compactMessagesLink = isAuthenticated ? (
    <Link
      to="/messages"
      className={compactIconLinkClass}
      aria-label={
        chatUnreadTotal > 0 ? `Messages, ${chatUnreadTotal} unread` : 'Messages'
      }
    >
      <MessageIcon />
      {chatUnreadTotal > 0 && (
        <span className={compactBadgeClass}>{chatUnreadTotal}</span>
      )}
    </Link>
  ) : null;

  const themeIconButton = (
    <Button
      variant="secondary"
      size="sm"
      onClick={toggleTheme}
      aria-label={themeButtonLabel}
    >
      <ThemeIcon theme={theme} />
    </Button>
  );

  const userLoggedOptions = (
    <>
      <span className={signedInTextClass}>
        <span className={usernameClass}>{user?.username}</span>
      </span>

      <div className={compactAuthenticatedActionsClass}>
        <Link
          to="/profile"
          className={desktopProfileLinkClass}
          aria-label="Profile"
        >
          <span aria-hidden="true" className={desktopProfileAvatarWrapperClass}>
            <Avatar
              user={user}
              size="xs"
              className={desktopProfileAvatarClass}
            />
          </span>
          Profile
        </Link>

        {compactMessagesLink}

        <span className={notificationWrapperClass}>
          <NotificationBell />
        </span>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => signOut.mutate()}
          disabled={signOut.isPending}
        >
          {signOut.isPending ? 'Signing out...' : 'Sign out'}
        </Button>
      </div>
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
          <button
            type="button"
            className={mobileMenuButtonClass}
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen((current) => !current)}
          >
            ☰
          </button>

          <Link to="/categories" className={brandClass}>
            Forum
          </Link>

          <nav className={desktopNavClass} aria-label="Main navigation">
            {desktopNavigationLinks}
          </nav>
        </div>

        <div className={rightClass}>
          <div className={desktopThemeButtonClass}>{themeIconButton}</div>

          {isBootstrapping
            ? loadingSessionSpan
            : isAuthenticated
              ? userLoggedOptions
              : userLoggoutOptions}
        </div>
      </div>

      {isMobileMenuOpen && (
        <nav className={mobileNavClass} aria-label="Mobile navigation">
          <div className={mobileNavLinksClass}>{mobileNavigationLinks}</div>

          <div className={mobileActionsClass}>
            {isAuthenticated && (
              <Link
                to="/profile"
                className={secondaryButtonClass}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Profile
              </Link>
            )}

            {themeIconButton}
          </div>
        </nav>
      )}
    </header>
  );
}

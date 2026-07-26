import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useAuthAccess } from '../auth/useAuthAccess';
import { useSignOut } from '../../hooks/queries/auth/useSignOut';
import { useConversations } from '../../hooks/queries/messages/useConversations';
import { useAdminReportsPendingCount } from '../../hooks/queries/reports/useAdminReportsPendingCount';
import { useConversationsSocket } from '../../hooks/ui/messages/useConversationsSocket';
import { useTheme } from '../theme/useTheme';
import { MessageIcon, ThemeIcon } from '../icons';
import { Avatar } from '../media/Avatar';
import { Button } from '../primitives/button/Button';
import { NotificationBell } from './NotificationBell';
import {
  headerClass,
  innerClass,
  leftClass,
  brandClass,
  desktopNavClass,
  navLinkClass,
  navBadgeClass,
  mobileMenuButtonClass,
  mobileNavClass,
  mobileNavLinksClass,
  mobileActionsClass,
  rightClass,
  compactAuthenticatedActionsClass,
  desktopThemeButtonClass,
  compactIconLinkClass,
  compactBadgeClass,
  notificationWrapperClass,
  secondaryButtonClass,
  desktopProfileLinkClass,
  desktopProfileAvatarWrapperClass,
  desktopProfileAvatarClass,
  subtleLinkClass,
  primaryLinkClass,
  statusTextClass,
  signedInTextClass,
  usernameClass,
} from '../../styles/ui/Header';

const BRAND_LABEL = 'Forum';

const HOME_LABEL = 'Home';
const LOUNGE_LABEL = 'Lounge';
const GAMES_LABEL = 'Games';
const SEARCH_LABEL = 'Search';
const FILES_LABEL = 'Files';
const DEMO_MAILBOX_LABEL = 'Demo Mailbox';
const ADMIN_LABEL = 'Admin';
const REPORTS_LABEL = 'Reports';

const SIGN_IN_LABEL = 'Sign in';
const SIGN_UP_LABEL = 'Sign up';
const SIGN_OUT_LABEL = 'Sign out';
const SIGNING_OUT_LABEL = 'Signing out...';

const PROFILE_LABEL = 'Profile';
const MESSAGES_LABEL = 'Messages';
const LOADING_SESSION_LABEL = 'Loading session...';

const MAIN_NAVIGATION_LABEL = 'Main navigation';
const MOBILE_NAVIGATION_LABEL = 'Mobile navigation';
const TOGGLE_NAVIGATION_MENU_LABEL = 'Toggle navigation menu';

const SWITCH_TO_LIGHT_MODE_LABEL = 'Switch to light mode';
const SWITCH_TO_DARK_MODE_LABEL = 'Switch to dark mode';

const PENDING_REPORTS_LABEL = 'pending';
const UNREAD_MESSAGES_LABEL = 'unread';

const baseNavigationItems = [
  { to: '/categories', label: HOME_LABEL },
  { to: '/lounge', label: LOUNGE_LABEL },
  { to: '/games', label: GAMES_LABEL },
  { to: '/search', label: SEARCH_LABEL },
] as const;

const authenticatedNavigationItems = [
  { to: '/files', label: FILES_LABEL },
  { to: '/demo-mailbox', label: DEMO_MAILBOX_LABEL },
] as const;

const adminNavigationItems = [
  { to: '/admin/users', label: ADMIN_LABEL },
] as const;

export function Header() {
  const { user, status, isAuthenticated, isAdmin } = useAuthAccess();
  const signOut = useSignOut();
  const { theme, toggleTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isBootstrapping = status === 'bootstrapping';
  const conversations = useConversations(isAuthenticated);
  const reportCount = useAdminReportsPendingCount(isAdmin);
  const pendingReportsCount = reportCount.data?.pending_count ?? 0;
  const chatUnreadTotal =
    conversations.data?.conversations.reduce(
      (total, conversation) => total + conversation.unread_count,
      0,
    ) ?? 0;

  useConversationsSocket();

  const themeButtonLabel =
    theme === 'dark' ? SWITCH_TO_LIGHT_MODE_LABEL : SWITCH_TO_DARK_MODE_LABEL;
  const hasPendingReports = pendingReportsCount > 0;
  const hasUnreadMessages = chatUnreadTotal > 0;
  const reportsAriaLabel = hasPendingReports
    ? `${REPORTS_LABEL}, ${pendingReportsCount} ${PENDING_REPORTS_LABEL}`
    : undefined;
  const messagesAriaLabel = hasUnreadMessages
    ? `${MESSAGES_LABEL}, ${chatUnreadTotal} ${UNREAD_MESSAGES_LABEL}`
    : MESSAGES_LABEL;
  const signOutButtonLabel = signOut.isPending
    ? SIGNING_OUT_LABEL
    : SIGN_OUT_LABEL;

  function closeMobileMenu() {
    setIsMobileMenuOpen(false);
  }

  function toggleMobileMenu() {
    setIsMobileMenuOpen((current) => !current);
  }

  function signOutUser() {
    signOut.mutate();
  }

  return (
    <header className={headerClass}>
      <div className={innerClass}>
        <div className={leftClass}>
          <button
            type="button"
            className={mobileMenuButtonClass}
            aria-label={TOGGLE_NAVIGATION_MENU_LABEL}
            aria-expanded={isMobileMenuOpen}
            onClick={toggleMobileMenu}
          >
            ☰
          </button>

          <Link to="/categories" className={brandClass}>
            {BRAND_LABEL}
          </Link>

          <nav className={desktopNavClass} aria-label={MAIN_NAVIGATION_LABEL}>
            {baseNavigationItems.map((item) => (
              <Link key={item.to} to={item.to} className={navLinkClass}>
                {item.label}
              </Link>
            ))}

            {isAuthenticated &&
              authenticatedNavigationItems.map((item) => (
                <Link key={item.to} to={item.to} className={navLinkClass}>
                  {item.label}
                </Link>
              ))}

            {isAdmin &&
              adminNavigationItems.map((item) => (
                <Link key={item.to} to={item.to} className={navLinkClass}>
                  {item.label}
                </Link>
              ))}

            {isAdmin && (
              <Link
                to="/admin/reports"
                className={navLinkClass}
                aria-label={reportsAriaLabel}
              >
                {REPORTS_LABEL}
                {hasPendingReports && (
                  <span className={navBadgeClass}>{pendingReportsCount}</span>
                )}
              </Link>
            )}
          </nav>
        </div>

        <div className={rightClass}>
          <div className={desktopThemeButtonClass}>
            <Button
              variant="secondary"
              size="sm"
              onClick={toggleTheme}
              aria-label={themeButtonLabel}
            >
              <ThemeIcon theme={theme} />
            </Button>
          </div>

          {isBootstrapping && (
            <span className={statusTextClass}>{LOADING_SESSION_LABEL}</span>
          )}

          {!isBootstrapping && isAuthenticated && (
            <>
              <span className={signedInTextClass}>
                <span className={usernameClass}>{user?.username}</span>
              </span>

              <div className={compactAuthenticatedActionsClass}>
                <Link
                  to="/profile"
                  className={desktopProfileLinkClass}
                  aria-label={PROFILE_LABEL}
                >
                  <span
                    aria-hidden="true"
                    className={desktopProfileAvatarWrapperClass}
                  >
                    <Avatar
                      user={user}
                      size="xs"
                      className={desktopProfileAvatarClass}
                    />
                  </span>
                  {PROFILE_LABEL}
                </Link>

                <Link
                  to="/messages"
                  className={compactIconLinkClass}
                  aria-label={messagesAriaLabel}
                >
                  <MessageIcon />
                  {hasUnreadMessages && (
                    <span className={compactBadgeClass}>{chatUnreadTotal}</span>
                  )}
                </Link>

                <span className={notificationWrapperClass}>
                  <NotificationBell />
                </span>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={signOutUser}
                  disabled={signOut.isPending}
                >
                  {signOutButtonLabel}
                </Button>
              </div>
            </>
          )}

          {!isBootstrapping && !isAuthenticated && (
            <>
              <Link to="/sign_in" className={subtleLinkClass}>
                {SIGN_IN_LABEL}
              </Link>

              <Link to="/sign_up" className={primaryLinkClass}>
                {SIGN_UP_LABEL}
              </Link>
            </>
          )}
        </div>
      </div>

      {isMobileMenuOpen && (
        <nav className={mobileNavClass} aria-label={MOBILE_NAVIGATION_LABEL}>
          <div className={mobileNavLinksClass}>
            {baseNavigationItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={navLinkClass}
                onClick={closeMobileMenu}
              >
                {item.label}
              </Link>
            ))}

            {isAuthenticated &&
              authenticatedNavigationItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={navLinkClass}
                  onClick={closeMobileMenu}
                >
                  {item.label}
                </Link>
              ))}

            {isAdmin &&
              adminNavigationItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={navLinkClass}
                  onClick={closeMobileMenu}
                >
                  {item.label}
                </Link>
              ))}

            {isAdmin && (
              <Link
                to="/admin/reports"
                className={navLinkClass}
                aria-label={reportsAriaLabel}
                onClick={closeMobileMenu}
              >
                {REPORTS_LABEL}
                {hasPendingReports && (
                  <span className={navBadgeClass}>{pendingReportsCount}</span>
                )}
              </Link>
            )}
          </div>

          <div className={mobileActionsClass}>
            {isAuthenticated && (
              <Link
                to="/profile"
                className={secondaryButtonClass}
                onClick={closeMobileMenu}
              >
                {PROFILE_LABEL}
              </Link>
            )}

            <Button
              variant="secondary"
              size="sm"
              onClick={toggleTheme}
              aria-label={themeButtonLabel}
            >
              <ThemeIcon theme={theme} />
            </Button>
          </div>
        </nav>
      )}
    </header>
  );
}

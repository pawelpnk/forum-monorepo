import { Outlet } from '@tanstack/react-router';
import { DebugOverlay } from '../ui/debug/DebugOverlay';
import { Header } from '../ui/header/Header';
import { NotificationsStreamProvider } from '../ui/notifications/NotificationsStreamProvider';
import { RestrictionModal } from '../ui/restrictions/RestrictionModal';

const rootClass =
  'min-h-screen bg-zinc-100 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100';

const mainClass = 'mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8';

export function RootLayout() {
  return (
    <div className={rootClass}>
      <NotificationsStreamProvider>
        <Header />
        <main className={mainClass}>
          <Outlet />
        </main>
        <RestrictionModal />
        <DebugOverlay />
      </NotificationsStreamProvider>
    </div>
  );
}

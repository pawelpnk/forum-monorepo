import { Outlet } from '@tanstack/react-router';
import { Header } from '../ui/header/Header';
import { Footer } from '../ui/footer/Footer';
import { NotificationsStreamProvider } from '../ui/notifications/NotificationsStreamProvider';
import { RestrictionModal } from '../ui/restrictions/RestrictionModal';

const rootClass =
  'flex min-h-screen flex-col bg-zinc-100 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100';

const mainClass = 'mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8';

export function RootLayout() {
  return (
    <div className={rootClass}>
      <NotificationsStreamProvider>
        <Header />
        <main className={mainClass}>
          <Outlet />
        </main>
        <Footer />
        <RestrictionModal />
      </NotificationsStreamProvider>
    </div>
  );
}

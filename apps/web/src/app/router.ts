import {
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from '@tanstack/react-router';
import { CategoriesPage } from '../components/categories/CategoriesPage';
import { TopicsPage } from '../components/topics/TopicsPage';
import { PostsPage } from '../components/posts/PostsPage';
import { LoungePage } from '../components/lounge/LoungePage';
import { LoungePostThreadPage } from '../components/lounge/LoungePostThreadPage';
import { SearchPage } from '../components/search/SearchPage';
import { MessagesPage } from '../components/messages/MessagesPage';
import { RootLayout } from './RootLayout';
import { SignInPage } from '../components/auth/SignInPage';
import { SignUpPage } from '../components/auth/SignUpPage';
import { ProfilePage } from '../components/user/ProfilePage';
import { UserProfilePage } from '../components/user/UserProfilePage';
import { AdminUsersPage } from '../components/admin/AdminUsersPage';
import { AdminUserDetailPage } from '../components/admin/AdminUserDetailPage';
import { AdminReportsPage } from '../components/admin/AdminReportsPage';
import { NotificationsPage } from '../components/notifications/NotificationsPage';
import { GamesPage } from '../components/games/GamesPage';
import { SnakePage } from '../components/games/SnakePage';
import { TetrisPage } from '../components/games/TetrisPage';
import { BreakoutPage } from '../components/games/BreakoutPage';
import { DxBallPage } from '../components/games/DxBallPage';
import { DinoRunnerPage } from '../components/games/DinoRunnerPage';
import { TwentyFortyEightPage } from '../components/games/TwentyFortyEightPage';
import { MinesweeperPage } from '../components/games/MinesweeperPage';
import { SpiderSolitairePage } from '../components/games/SpiderSolitairePage';
import { DemoMailboxPage } from '../components/demoMailbox/DemoMailboxPage';
import { FilePackagesPage } from '../components/filePackages/FilePackagesPage';

const rootRoute = createRootRoute({
  component: RootLayout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/categories' });
  },
});

const categoriesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/categories',
  component: CategoriesPage,
});

const categoryTopicsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/categories/$categoryId/topics',
  component: TopicsPage,
});

const topicPostsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/topics/$topicId/posts',
  component: PostsPage,
});

const loungeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/lounge',
  component: LoungePage,
});

const loungePostThreadRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/lounge/posts/$loungePostId',
  component: LoungePostThreadPage,
});

const gamesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/games',
  component: GamesPage,
});

const snakeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/games/snake',
  component: SnakePage,
});

const tetrisRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/games/tetris',
  component: TetrisPage,
});

const breakoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/games/breakout',
  component: BreakoutPage,
});

const dxBallRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/games/dx-ball',
  component: DxBallPage,
});

const dinoRunnerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/games/dino-runner',
  component: DinoRunnerPage,
});

const twentyFortyEightRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/games/2048',
  component: TwentyFortyEightPage,
});

const minesweeperRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/games/minesweeper',
  component: MinesweeperPage,
});

const spiderSolitaireRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/games/spider-solitaire',
  component: SpiderSolitairePage,
});

const searchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/search',
  component: SearchPage,
});

const notificationsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/notifications',
  component: NotificationsPage,
});

const messagesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/messages',
  component: MessagesPage,
});

const demoMailboxRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/demo-mailbox',
  component: DemoMailboxPage,
});

const filePackagesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/files',
  component: FilePackagesPage,
});

const conversationMessagesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/messages/$conversationId',
  component: MessagesPage,
});

const signInRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/sign_in',
  component: SignInPage,
});

const signUpRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/sign_up',
  component: SignUpPage,
});

// Password reset routes are intentionally absent in demo mailbox mode.
// Password reset requires a real email inbox ownership guarantee and should be re-enabled only with real SMTP delivery.
const userProfileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/profile',
  component: ProfilePage,
});

const publicUserProfileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/users/$username',
  component: UserProfilePage,
});

const adminUsersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/users',
  component: AdminUsersPage,
});

const adminReportsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/reports',
  component: AdminReportsPage,
});

const adminUserDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/users/$userId',
  component: AdminUserDetailPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  categoriesRoute,
  categoryTopicsRoute,
  topicPostsRoute,
  loungeRoute,
  loungePostThreadRoute,
  gamesRoute,
  snakeRoute,
  tetrisRoute,
  breakoutRoute,
  dxBallRoute,
  dinoRunnerRoute,
  twentyFortyEightRoute,
  minesweeperRoute,
  spiderSolitaireRoute,
  searchRoute,
  notificationsRoute,
  messagesRoute,
  demoMailboxRoute,
  filePackagesRoute,
  conversationMessagesRoute,
  signInRoute,
  signUpRoute,
  userProfileRoute,
  publicUserProfileRoute,
  adminUsersRoute,
  adminReportsRoute,
  adminUserDetailRoute,
]);

export const router = createRouter({
  routeTree,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export function AppRouter() {
  return null;
}

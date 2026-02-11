import {
  Link,
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from '@tanstack/react-router';
import { CategoriesPage } from '../components/categories/CategoriesPage';
import { TopicsPage } from '../components/topics/TopicsPage';
import { PostsPage } from '../components/posts/PostsPage';

const rootRoute = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  return (
    <div style={{ padding: 16 }}>
      <nav style={{ marginBottom: 12 }}>
        <Link to="/categories">Categories</Link>
      </nav>
      <Outlet />
    </div>
  );
}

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

const routeTree = rootRoute.addChildren([
  indexRoute,
  categoriesRoute,
  categoryTopicsRoute,
  topicPostsRoute,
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
  return <RouterProvider router={router} />;
}

import { Link, Outlet } from '@tanstack/react-router';

export function RootLayout() {
  return (
    <div style={{ padding: 16 }}>
      <nav style={{ marginBottom: 12 }}>
        <Link to="/categories">Categories</Link>
      </nav>
      <Outlet />
    </div>
  );
}

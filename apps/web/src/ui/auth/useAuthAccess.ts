import { useAuth } from './useAuth';

export function useAuthAccess() {
  const { status, user } = useAuth();
  const isAuthenticated = status === 'authenticated' && user !== null;
  const isAdmin = status === 'authenticated' && user?.role === 'admin';

  return {
    status,
    user,
    isAuthenticated,
    isAdmin,
  };
}

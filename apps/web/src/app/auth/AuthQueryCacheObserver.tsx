import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { AuthStatus } from '../../ui/auth/auth-context';
import { useAuth } from '../../ui/auth/useAuth';

export function AuthQueryCacheObserver() {
  const { status } = useAuth();
  const queryClient = useQueryClient();
  const previousStatusRef = useRef<AuthStatus | null>(null);

  useEffect(() => {
    const previousStatus = previousStatusRef.current;

    if (
      previousStatus !== null &&
      previousStatus !== 'guest' &&
      status === 'guest'
    ) {
      queryClient.clear();
    }

    previousStatusRef.current = status;
  }, [queryClient, status]);

  return null;
}

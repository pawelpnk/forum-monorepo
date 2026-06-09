import {
  createApiClient,
  isApiError,
  refreshSession,
  type RefreshResponse,
} from '@forum/shared';
import {
  clearAuthSession,
  getAccessToken,
  setAuthSession,
} from './auth/authSession';
import { setRestrictionNoticeFromError } from '../ui/restrictions/restrictionNoticeStore';

let refreshAuthSessionPromise: Promise<RefreshResponse> | null = null;

export const rawApi = createApiClient({
  baseUrl: '/api',
});

export const api = createApiClient({
  baseUrl: '/api',
  getAccessToken,
  onUnauthorized: async () => {
    try {
      const data = await refreshAuthSession();

      return data.access_token;
    } catch {
      return null;
    }
  },
  onAuthFailed: clearAuthSession,
});

export function refreshAuthSession() {
  if (!refreshAuthSessionPromise) {
    refreshAuthSessionPromise = refreshSession(rawApi)
      .then((data) => {
        setAuthSession({
          accessToken: data.access_token,
          user: data.user,
        });

        return data;
      })
      .catch((error: unknown) => {
        if (isApiError(error)) {
          setRestrictionNoticeFromError(error);
        }

        clearAuthSession();
        throw error;
      })
      .finally(() => {
        refreshAuthSessionPromise = null;
      });
  }

  return refreshAuthSessionPromise;
}

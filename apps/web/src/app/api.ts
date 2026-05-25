import { createApiClient, isApiError, refreshSession } from '@forum/shared';
import {
  clearAuthSession,
  getAccessToken,
  setAuthSession,
} from './auth/authSession';
import { setRestrictionNoticeFromError } from '../ui/restrictions/restrictionNoticeStore';

export const rawApi = createApiClient({
  baseUrl: '/api',
});

export const api = createApiClient({
  baseUrl: '/api',
  getAccessToken,
  onUnauthorized: async () => {
    try {
      const data = await refreshSession(rawApi);

      setAuthSession({
        accessToken: data.access_token,
        user: data.user,
      });

      return data.access_token;
    } catch (error) {
      if (isApiError(error)) {
        setRestrictionNoticeFromError(error);
      }

      clearAuthSession();
      return null;
    }
  },
  onAuthFailed: clearAuthSession,
});

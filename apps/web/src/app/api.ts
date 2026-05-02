import { createApiClient, refreshSession } from '@forum/shared';
import {
  clearAuthSession,
  getAccessToken,
  setAuthSession,
} from './auth/authSession';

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
    } catch {
      clearAuthSession();
      return null;
    }
  },
  onAuthFailed: clearAuthSession,
});

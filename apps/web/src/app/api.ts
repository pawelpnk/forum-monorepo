import {
  createApiClient,
  isApiError,
  refreshSession,
  signOut,
  type ApiError,
  type RefreshResponse,
} from '@forum/shared';
import {
  clearAuthSession,
  getAccessToken,
  setAuthSession,
  shouldRefreshAccessToken,
} from './auth/authSession';
import { setRestrictionNoticeFromError } from '../ui/restrictions/restrictionNoticeStore';

let refreshAuthSessionPromise: Promise<RefreshResponse> | null = null;
let accountBannedSignOutPromise: Promise<void> | null = null;

export const rawApi = createApiClient({
  baseUrl: '/api',
});

export const api = createApiClient({
  baseUrl: '/api',
  getAccessToken,
  shouldRefreshAccessToken,
  refreshAccessToken: async () => {
    const data = await refreshAuthSession();

    return data.access_token;
  },
  onAuthFailed: clearAuthSession,
  onApiError: handleAccountBanned,
});

export function refreshAuthSession() {
  if (!refreshAuthSessionPromise) {
    refreshAuthSessionPromise = refreshSession(rawApi)
      .then((data) => {
        setAuthSession({
          accessToken: data.access_token,
          accessTokenExpiresAt: data.expires_at,
          user: data.user,
        });

        return data;
      })
      .catch(async (error: unknown) => {
        if (isAccountBannedApiError(error)) {
          await handleAccountBanned(error);
        } else {
          if (isApiError(error)) {
            setRestrictionNoticeFromError(error);
          }

          clearAuthSession();
        }

        throw error;
      })
      .finally(() => {
        refreshAuthSessionPromise = null;
      });
  }

  return refreshAuthSessionPromise;
}

export async function handleAccountBanned(error: unknown) {
  if (!isAccountBannedApiError(error)) return;

  setRestrictionNoticeFromError(error);

  if (!accountBannedSignOutPromise) {
    accountBannedSignOutPromise = signOut(rawApi)
      .catch(() => undefined)
      .finally(() => {
        clearAuthSession();
        accountBannedSignOutPromise = null;
      });
  }

  await accountBannedSignOutPromise;
}

function isAccountBannedApiError(error: unknown): error is ApiError {
  return isApiError(error) && error.error.code === 'account_banned';
}

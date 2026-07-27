import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { refreshAuthSession } from '../../../app/api';
import { getAccessToken } from '../../../app/auth/authSession';
import { handleNotificationStreamCacheEvent } from '../../queries/notifications/notificationsStreamCache';
import { useAuthAccess } from '../../../ui/auth/useAuthAccess';
import {
  isAbortError,
  notificationStreamUrl,
  readNotificationStream,
} from '../../../utils/notifications/notificationStream';

const NORMAL_RECONNECT_DELAY_MS = 750;
const INITIAL_ERROR_RECONNECT_DELAY_MS = 1000;
const MAX_ERROR_RECONNECT_DELAY_MS = 30_000;

let activeStreamOwner: symbol | null = null;

export function useNotificationsStream() {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuthAccess();
  const abortControllerRef = useRef<AbortController | null>(null);
  const closedRef = useRef(true);
  const handlingUnauthorizedStreamRef = useRef(false);
  const isAuthenticatedRef = useRef(isAuthenticated);
  const queryClientRef = useRef(queryClient);
  const retryAttemptRef = useRef(0);
  const retryTimerRef = useRef<ReturnType<typeof window.setTimeout> | null>(
    null,
  );
  const streamVersionRef = useRef(0);
  const unauthorizedRefreshAttemptedRef = useRef(false);

  isAuthenticatedRef.current = isAuthenticated;
  queryClientRef.current = queryClient;

  useEffect(() => {
    if (!isAuthenticated || !getAccessToken()) return undefined;
    if (activeStreamOwner) return undefined;

    const streamOwner = Symbol('notifications-stream');
    activeStreamOwner = streamOwner;
    closedRef.current = false;
    handlingUnauthorizedStreamRef.current = false;
    retryAttemptRef.current = 0;
    unauthorizedRefreshAttemptedRef.current = false;

    function pageIsHidden() {
      return document.visibilityState === 'hidden';
    }

    function clearRetryTimer() {
      if (!retryTimerRef.current) return;

      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }

    function abortActiveStream() {
      const currentAbortController = abortControllerRef.current;
      abortControllerRef.current = null;
      currentAbortController?.abort();
    }

    function stopActiveStream() {
      streamVersionRef.current += 1;
      abortActiveStream();
    }

    function ownsCurrentStream() {
      return activeStreamOwner === streamOwner;
    }

    function canUseStreamVersion(version: number) {
      return (
        !closedRef.current &&
        isAuthenticatedRef.current &&
        ownsCurrentStream() &&
        streamVersionRef.current === version
      );
    }

    function streamIsCurrent(
      version: number,
      currentAbortController: AbortController,
    ) {
      return (
        canUseStreamVersion(version) &&
        abortControllerRef.current === currentAbortController &&
        !currentAbortController.signal.aborted
      );
    }

    function scheduleReconnect(
      reason: 'normal-close' | 'error',
      version: number,
    ) {
      if (
        !canUseStreamVersion(version) ||
        retryTimerRef.current ||
        pageIsHidden()
      ) {
        return;
      }

      const delay =
        reason === 'normal-close'
          ? NORMAL_RECONNECT_DELAY_MS
          : errorReconnectDelayMs(retryAttemptRef.current);

      if (reason === 'error') {
        retryAttemptRef.current += 1;
      }

      retryTimerRef.current = window.setTimeout(() => {
        retryTimerRef.current = null;
        if (!canUseStreamVersion(version)) return;

        void openStream();
      }, delay);
    }

    function reconnectFresh() {
      if (
        closedRef.current ||
        !isAuthenticatedRef.current ||
        !ownsCurrentStream() ||
        pageIsHidden()
      ) {
        return;
      }

      retryAttemptRef.current = 0;
      void openStream();
    }

    async function handleUnauthorizedStream(
      version: number,
      currentAbortController: AbortController,
      unauthorizedAccessToken: string,
    ) {
      if (
        !streamIsCurrent(version, currentAbortController) ||
        handlingUnauthorizedStreamRef.current
      ) {
        return;
      }

      clearRetryTimer();
      stopActiveStream();

      const latestAccessToken = getAccessToken();
      if (latestAccessToken && latestAccessToken !== unauthorizedAccessToken) {
        retryAttemptRef.current = 0;
        void openStream();
        return;
      }

      if (unauthorizedRefreshAttemptedRef.current) return;

      unauthorizedRefreshAttemptedRef.current = true;
      handlingUnauthorizedStreamRef.current = true;

      try {
        await refreshAuthSession();
      } catch {
        return;
      } finally {
        handlingUnauthorizedStreamRef.current = false;
      }

      if (
        closedRef.current ||
        !isAuthenticatedRef.current ||
        !ownsCurrentStream() ||
        pageIsHidden()
      ) {
        return;
      }
      if (!getAccessToken()) return;

      retryAttemptRef.current = 0;
      void openStream();
    }

    function handleVisibilityChange() {
      if (pageIsHidden()) {
        clearRetryTimer();
        stopActiveStream();
        return;
      }

      reconnectFresh();
    }

    function handlePageHidden() {
      clearRetryTimer();
      stopActiveStream();
    }

    async function openStream() {
      if (
        closedRef.current ||
        !isAuthenticatedRef.current ||
        !ownsCurrentStream() ||
        handlingUnauthorizedStreamRef.current ||
        pageIsHidden()
      ) {
        return;
      }

      clearRetryTimer();
      streamVersionRef.current += 1;
      const currentVersion = streamVersionRef.current;
      abortActiveStream();

      const currentAccessToken = getAccessToken();
      if (!currentAccessToken) return;

      const currentAbortController = new AbortController();
      abortControllerRef.current = currentAbortController;

      try {
        const response = await fetch(notificationStreamUrl(), {
          cache: 'no-store',
          headers: {
            Authorization: `Bearer ${currentAccessToken}`,
          },
          signal: currentAbortController.signal,
        });

        if (!streamIsCurrent(currentVersion, currentAbortController)) return;
        if (response.status === 401) {
          void handleUnauthorizedStream(
            currentVersion,
            currentAbortController,
            currentAccessToken,
          );
          return;
        }
        if (!response.ok || !response.body) {
          scheduleReconnect('error', currentVersion);
          return;
        }

        retryAttemptRef.current = 0;
        unauthorizedRefreshAttemptedRef.current = false;

        await readNotificationStream({
          stream: response.body,
          signal: currentAbortController.signal,
          onEvent: (event) => {
            if (!streamIsCurrent(currentVersion, currentAbortController)) {
              return;
            }

            handleNotificationStreamCacheEvent(event, queryClientRef.current);
          },
        });

        if (streamIsCurrent(currentVersion, currentAbortController)) {
          scheduleReconnect('normal-close', currentVersion);
        }
      } catch (error) {
        if (
          !canUseStreamVersion(currentVersion) ||
          currentAbortController.signal.aborted ||
          isAbortError(error)
        ) {
          return;
        }

        scheduleReconnect('error', currentVersion);
      } finally {
        if (abortControllerRef.current === currentAbortController) {
          abortControllerRef.current = null;
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHidden);
    window.addEventListener('beforeunload', handlePageHidden);
    void openStream();

    return () => {
      closedRef.current = true;
      clearRetryTimer();
      stopActiveStream();
      handlingUnauthorizedStreamRef.current = false;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHidden);
      window.removeEventListener('beforeunload', handlePageHidden);

      if (activeStreamOwner === streamOwner) {
        activeStreamOwner = null;
      }
    };
  }, [isAuthenticated]);
}

function errorReconnectDelayMs(attempt: number) {
  return Math.min(
    INITIAL_ERROR_RECONNECT_DELAY_MS * 2 ** attempt,
    MAX_ERROR_RECONNECT_DELAY_MS,
  );
}

import { createApiClient } from '@forum/shared';
import { getAccessToken } from './auth/authSession';

export const api = createApiClient({
  baseUrl: '/api',
  getAccessToken,
});

import {
  getBookmarks,
  type ApiError,
  type BookmarksResponse,
} from '@forum/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../app/api';

export function useBookmarks(enabled = true) {
  return useQuery<BookmarksResponse, ApiError>({
    queryKey: ['bookmarks'],
    queryFn: () => getBookmarks(api),
    enabled,
  });
}

import type { ApiClient } from './client';
import type {
  AuthResponse,
  Category,
  CreatePostResponse,
  MarkNotificationReadResponse,
  NotificationStreamEvent,
  NotificationsResponse,
  PublicUserProfile,
  UnreadCountResponse,
  PostReactionDetails,
  TogglePostReactionResponse,
  MeResponse,
  ReactionKind,
  RefreshResponse,
  SignInRequest,
  SignUpRequest,
  Topic,
  TopicPosts,
  CreateTopicRequest,
  CreateTopicResponse,
  TopicCreationLimit,
} from './types';

export function getCategories(api: ApiClient) {
  return api.get<Category[]>('/categories');
}

export function getCategoryTopics(api: ApiClient, categoryId: number) {
  return api.get<Topic[]>(`/categories/${categoryId}/topics`);
}

export function createTopic(
  api: ApiClient,
  categoryId: number,
  body: CreateTopicRequest,
) {
  return api.post<CreateTopicResponse>(
    `/categories/${categoryId}/topics`,
    body,
  );
}

export function getTopicCreationLimit(api: ApiClient) {
  return api.get<TopicCreationLimit>('/topics/creation_limit');
}

export function getTopicPosts(api: ApiClient, topicId: number) {
  return api.get<TopicPosts>(`/topics/${topicId}/posts`);
}

export function createPost(api: ApiClient, topicId: number, body: string) {
  return api.post<CreatePostResponse>(`/topics/${topicId}/posts`, {
    post: { body },
  });
}

export function updatePost(
  api: ApiClient,
  topicId: number,
  postId: number,
  body: string,
) {
  return api.patch<CreatePostResponse>(`/topics/${topicId}/posts/${postId}`, {
    post: { body },
  });
}

export function deletePost(api: ApiClient, topicId: number, postId: number) {
  return api.delete<void>(`/topics/${topicId}/posts/${postId}`);
}

export function togglePostReaction(
  api: ApiClient,
  topicId: number,
  postId: number,
  kind: ReactionKind,
) {
  return api.put<TogglePostReactionResponse>(
    `/topics/${topicId}/posts/${postId}/reaction`,
    {
      reaction: { kind },
    },
  );
}

export function getPostReactionDetails(
  api: ApiClient,
  topicId: number,
  postId: number,
) {
  return api.get<PostReactionDetails>(
    `/topics/${topicId}/posts/${postId}/reactions`,
  );
}

export function deleteTopic(
  api: ApiClient,
  categoryId: number,
  topicId: number,
) {
  return api.delete<void>(`/categories/${categoryId}/topics/${topicId}`);
}

export function getNotifications(api: ApiClient) {
  return api.get<NotificationsResponse>('/notifications');
}

export function getUserProfile(api: ApiClient, username: string) {
  return api.get<PublicUserProfile>(`/users/${username}`);
}

export function getNotificationUnreadCount(api: ApiClient) {
  return api.get<UnreadCountResponse>('/notifications/unread_count');
}

export function markNotificationRead(api: ApiClient, notificationId: number) {
  return api.patch<MarkNotificationReadResponse>(
    `/notifications/${notificationId}/read`,
  );
}

export function markAllNotificationsRead(api: ApiClient) {
  return api.patch<UnreadCountResponse>('/notifications/read_all');
}

export function toggleUserReaction(
  api: ApiClient,
  username: string,
  kind: ReactionKind,
) {
  return api.put<PublicUserProfile>(`/users/${username}/reaction`, {
    reaction: { kind },
  });
}

export function parseNotificationStreamEvent(data: string) {
  return JSON.parse(data) as NotificationStreamEvent;
}

export function signUp(api: ApiClient, body: SignUpRequest) {
  return api.post<AuthResponse>('/sign_up', body);
}

export function signIn(api: ApiClient, body: SignInRequest) {
  return api.post<AuthResponse>('/sign_in', body);
}

export function refreshSession(api: ApiClient) {
  return api.post<RefreshResponse>('/refresh');
}

export function signOut(api: ApiClient) {
  return api.delete<void>('/sign_out');
}

export function getMe(api: ApiClient) {
  return api.get<MeResponse>('/me');
}

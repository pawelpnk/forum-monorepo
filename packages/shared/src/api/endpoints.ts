import type { ApiClient } from './client';
import type {
  AuthResponse,
  Category,
  CreatePostResponse,
  MeResponse,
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

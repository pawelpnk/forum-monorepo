import type { ApiClient } from './client';
import type { Category, CreatePostResponse, Topic, TopicPosts } from './types';

export function getCategories(api: ApiClient) {
  return api.get<Category[]>('/categories');
}

export function getCategoryTopics(api: ApiClient, categoryId: number) {
  return api.get<Topic[]>(`/categories/${categoryId}/topics`);
}

export function createPost(api: ApiClient, topicId: number, body: string) {
  return api.post<CreatePostResponse>(`/topics/${topicId}/posts`, {
    post: { body },
  });
}

export function getTopicPosts(api: ApiClient, topicId: number) {
  return api.get<TopicPosts>(`/topics/${topicId}/posts`);
}

export type Category = { id: number; name: string };

export type Topic = {
  id: number;
  title: string;
  category_id: number;
  can_delete: boolean;
};

export type UserRole = 'member' | 'admin';

export type PostAuthor = {
  id: number;
  username: string;
  role: UserRole;
};

export type Post = {
  id: number;
  body: string;
  topic_id: number;
  user_id: number;
  author: PostAuthor;
  can_edit: boolean;
  can_delete: boolean;
  reaction_score: number;
  my_reaction: ReactionKind | null;
  can_react: boolean;
  mentioned_users: MentionedUser[];
};

export type ReactionKind = 'like' | 'dislike';

export type User = { id: number; email: string; username: string; };

export type PublicUser = {
  id: number;
  username: string;
  role: UserRole;
  reaction_score: number;
  my_reaction: ReactionKind | null;
  can_react: boolean;
};

export type PublicUserStats = {
  topics_count: number;
  posts_count: number;
  posts_reaction_score: number;
};

export type PublicUserTopic = {
  id: number;
  title: string;
  category_id: number;
  category_name: string;
  created_at: string;
};

export type PublicUserPost = {
  id: number;
  excerpt: string;
  topic_id: number;
  topic_title: string;
  category_id: number;
  category_name: string;
  created_at: string;
  reaction_score: number;
};

export type PublicUserProfile = {
  user: PublicUser;
  stats: PublicUserStats;
  recent_topics: PublicUserTopic[];
  recent_posts: PublicUserPost[];
};

export type NotificationActor = {
  id: number;
  username: string;
};

export type NotificationMetadata = {
  topic_id?: number;
  post_id?: number;
  excerpt?: string;
  actor_username?: string;
  [key: string]: unknown;
};

export type Notification = {
  id: number;
  kind: string;
  read_at: string | null;
  created_at: string;
  metadata: NotificationMetadata;
  notifiable_type: string;
  notifiable_id: number;
  actor: NotificationActor;
};

export type NotificationsResponse = {
  notifications: Notification[];
};

export type UnreadCountResponse = {
  unread_count: number;
};

export type MarkNotificationReadResponse = {
  notification: Notification;
  unread_count: number;
};

export type NotificationStreamEvent = {
  type: 'notification.created';
  notification: Notification;
  unread_count: number;
};

export type TopicPosts = { topic: Topic; posts: Post[] };

export type CreateTopicRequest = {
  topic: {
    title: string;
    body: string;
  };
};

export type CreateTopicResponse = {
  topic: Topic;
};

export type TopicCreationLimit = {
  limit: number | null;
  used: number | null;
  remaining: number | null;
  unlimited: boolean;
};

export type CreatePostRequest = {
  post: {
    body: string;
  };
};

export type CreatePostResponse = {
  post: Post;
};

export type TogglePostReactionRequest = {
  reaction: {
    kind: ReactionKind;
  };
};

export type TogglePostReactionResponse = {
  post: Post;
};

export type ReactionUser = {
  id: number;
  username: string;
};

export type MentionedUser = {
  id: number;
  username: string;
};

export type PostReactionDetails = {
  likes: ReactionUser[];
  dislikes: ReactionUser[];
};

export type AuthResponse = {
  user: User;
  access_token: string;
};

export type MeResponse = {
  user: User;
};

export type SignUpRequest = {
  user: {
    email: string;
    username: string;
    password: string;
    password_confirmation: string;
  };
};

export type SignInRequest = {
  email: string;
  password: string;
};

export type RefreshResponse = {
  user: User;
  access_token: string;
};

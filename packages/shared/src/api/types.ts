export type Category = { id: number; name: string };

export type Topic = {
  id: number;
  title: string;
  category_id: number;
  can_delete: boolean;
};

export type Post = {
  id: number;
  body: string;
  topic_id: number;
  user_id: number;
  can_edit: boolean;
  can_delete: boolean;
  reaction_score: number;
  my_reaction: ReactionKind | null;
  can_react: boolean;
};

export type ReactionKind = 'like' | 'dislike';

export type User = { id: number; email: string; username: string; };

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

export type Category = { id: number; name: string };

export type Topic = { id: number; title: string; category_id: number };

export type Post = { id: number; body: string; topic_id: number };

export type User = { id: number; email: string; username: string; };

export type TopicPosts = { topic: Topic; posts: Post[] };

export type CreatePostRequest = {
  post: {
    body: string;
  };
};

export type CreatePostResponse = {
  post: Post;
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

export type Category = { id: number; name: string };

export type Topic = { id: number; title: string; category_id: number };

export type Post = { id: number; body: string; topic_id: number };

export type TopicPosts = { topic: Topic; posts: Post[] };

export type CreatePostRequest = {
  post: {
    body: string;
  };
};

export type CreatePostResponse = {
  post: Post;
};

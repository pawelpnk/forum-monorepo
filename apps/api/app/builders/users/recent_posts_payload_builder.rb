module Users
  class RecentPostsPayloadBuilder
    def initialize(user:, limit:, excerpt_length:)
      @user = user
      @limit = limit
      @excerpt_length = excerpt_length
    end

    def call
      load_posts
      build_payload
    end

    private

    attr_reader :user, :limit, :excerpt_length, :posts

    def load_posts
      @posts = Users::RecentPostsQuery.new(user: user, limit: limit).call
    end

    def build_payload
      posts.map do |post|
        build_post_payload(post)
      end
    end

    def build_post_payload(post)
      {
        id: post.id,
        excerpt: post.body.truncate(excerpt_length),
        topic_id: post.topic_id,
        topic_title: post.topic.title,
        category_id: post.topic.category_id,
        category_name: post.topic.category.name,
        created_at: post.created_at,
        reaction_score: post.reaction_score
      }
    end
  end
end

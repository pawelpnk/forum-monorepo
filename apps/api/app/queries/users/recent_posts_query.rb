module Users
  class RecentPostsQuery
    def initialize(user:, limit:, excerpt_length:)
      @user = user
      @limit = limit
      @excerpt_length = excerpt_length
    end

    def call
      user.posts
        .includes(topic: :category)
        .order(created_at: :desc)
        .limit(limit)
        .map do |post|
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

    private

    attr_reader :user, :limit, :excerpt_length
  end
end

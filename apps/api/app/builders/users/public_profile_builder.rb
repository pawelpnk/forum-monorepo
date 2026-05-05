module Users
  class PublicProfileBuilder
    RECENT_LIMIT = 10
    EXCERPT_LENGTH = 160

    def initialize(user:, current_user:)
      @user = user
      @current_user = current_user
    end

    def call
      {
        user: PublicUserBlueprint.render_as_hash(user, current_user: current_user),
        stats: {
          topics_count: user.topics.count,
          posts_count: user.posts.count,
          posts_reaction_score: user.posts_reaction_score
        },
        recent_topics: recent_topics,
        recent_posts: recent_posts
      }
    end

    private

    attr_reader :user, :current_user

    def recent_topics
      user.topics
        .includes(:category)
        .order(created_at: :desc)
        .limit(RECENT_LIMIT)
        .map do |topic|
          {
            id: topic.id,
            title: topic.title,
            category_id: topic.category_id,
            category_name: topic.category.name,
            created_at: topic.created_at
          }
        end
    end

    def recent_posts
      user.posts
        .includes(topic: :category)
        .order(created_at: :desc)
        .limit(RECENT_LIMIT)
        .map do |post|
          {
            id: post.id,
            excerpt: post.body.truncate(EXCERPT_LENGTH),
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
end

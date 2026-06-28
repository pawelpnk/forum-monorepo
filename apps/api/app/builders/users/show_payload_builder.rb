module Users
  class ShowPayloadBuilder
    RECENT_LIMIT = 10
    EXCERPT_LENGTH = 160

    def initialize(username:, current_user:)
      @username = username
      @current_user = current_user
    end

    def call
      find_profile_user
      build_stats
      load_recent_topics
      load_recent_posts

      {
        user: profile_user,
        stats: stats,
        recent_topics: recent_topics,
        recent_posts: recent_posts
      }
    end

    private

    attr_reader :username, :current_user, :profile_user, :stats, :recent_topics, :recent_posts

    def find_profile_user
      @profile_user = User.find_by!(username: username)
    end

    def build_stats
      @stats = {
        topics_count: profile_user.topics.count,
        posts_count: profile_user.posts.count,
        posts_reaction_score: profile_user.posts_reaction_score
      }
    end

    def load_recent_topics
      @recent_topics = Users::RecentTopicsPayloadBuilder.new(user: profile_user, limit: RECENT_LIMIT).call
    end

    def load_recent_posts
      @recent_posts = Users::RecentPostsPayloadBuilder.new(
        user: profile_user,
        limit: RECENT_LIMIT,
        excerpt_length: EXCERPT_LENGTH
      ).call
    end
  end
end

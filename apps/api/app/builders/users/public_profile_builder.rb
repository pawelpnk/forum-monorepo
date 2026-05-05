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
        recent_topics: Users::RecentTopicsQuery.new(user: user, limit: RECENT_LIMIT).call,
        recent_posts: Users::RecentPostsQuery.new(
          user: user,
          limit: RECENT_LIMIT,
          excerpt_length: EXCERPT_LENGTH
        ).call
      }
    end

    private

    attr_reader :user, :current_user
  end
end

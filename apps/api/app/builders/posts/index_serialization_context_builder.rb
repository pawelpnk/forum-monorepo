module Posts
  class IndexSerializationContextBuilder
    def initialize(posts:, current_user:)
      @posts = posts
      @current_user = current_user
    end

    def call
      {
        reaction_scores_by_post_id: reaction_scores_by_post_id,
        current_user_reactions_by_post_id: current_user_reactions_by_post_id,
        bookmarked_post_ids_by_current_user: bookmarked_post_ids_by_current_user,
        mentioned_users_by_post_id: mentioned_users_by_post_id
      }
    end

    private

    attr_reader :posts, :current_user

    def post_ids
      @post_ids ||= posts.map(&:id)
    end

    def reaction_scores_by_post_id
      Posts::ReactionScoresQuery.new(post_ids: post_ids).call
    end

    def current_user_reactions_by_post_id
      Posts::CurrentUserReactionsQuery.new(
        post_ids: post_ids,
        current_user: current_user
      ).call
    end

    def bookmarked_post_ids_by_current_user
      Posts::CurrentUserBookmarkedIdsQuery.new(
        post_ids: post_ids,
        current_user: current_user
      ).call
    end

    def mentioned_users_by_post_id
      Mentions::MentionedUsersContextBuilder.new(records: posts).call
    end
  end
end

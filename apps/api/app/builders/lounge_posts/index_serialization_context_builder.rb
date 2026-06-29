module LoungePosts
  class IndexSerializationContextBuilder
    def initialize(lounge_posts:, current_user:)
      @lounge_posts = lounge_posts
      @current_user = current_user
    end

    def call
      {
        bookmarked_lounge_post_ids_by_current_user: bookmarked_lounge_post_ids_by_current_user,
        subscribed_lounge_post_ids_by_current_user: subscribed_lounge_post_ids_by_current_user,
        mentioned_users_by_lounge_post_id: mentioned_users_by_lounge_post_id
      }
    end

    private

    attr_reader :lounge_posts, :current_user

    def lounge_post_ids
      @lounge_post_ids ||= lounge_posts.map(&:id)
    end

    def bookmarked_lounge_post_ids_by_current_user
      LoungePosts::CurrentUserBookmarkedIdsQuery.new(
        lounge_post_ids: lounge_post_ids,
        current_user: current_user
      ).call
    end

    def subscribed_lounge_post_ids_by_current_user
      LoungePosts::CurrentUserSubscribedIdsQuery.new(
        lounge_post_ids: lounge_post_ids,
        current_user: current_user
      ).call
    end

    def mentioned_users_by_lounge_post_id
      LoungePosts::MentionedUsersContextBuilder.new(lounge_posts: lounge_posts).call
    end
  end
end

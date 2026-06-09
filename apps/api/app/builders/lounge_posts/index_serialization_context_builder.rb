module LoungePosts
  class IndexSerializationContextBuilder
    USERNAME_PATTERN = Mentions::MentionExtractor::USERNAME_PATTERN
    MAX_MENTIONED_USERS = Mentions::MentionExtractor::MAX_MENTIONED_USERS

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
      return {} if current_user.blank? || lounge_post_ids.empty?

      Bookmark
        .where(user_id: current_user.id, bookmarkable_type: 'LoungePost', bookmarkable_id: lounge_post_ids)
        .pluck(:bookmarkable_id)
        .index_with(true)
    end

    def subscribed_lounge_post_ids_by_current_user
      return {} if current_user.blank? || lounge_post_ids.empty?

      Subscription
        .where(user_id: current_user.id, subscribable_type: 'LoungePost', subscribable_id: lounge_post_ids)
        .pluck(:subscribable_id)
        .index_with(true)
    end

    def mentioned_users_by_lounge_post_id
      users = mentioned_users_by_username

      lounge_posts.each_with_object({}) do |lounge_post, mentions|
        mentions[lounge_post.id] = mentioned_users_for(lounge_post, users)
      end
    end

    def mentioned_users_for(lounge_post, users)
      usernames_for(lounge_post).each_with_object([]) do |username, mentioned_users|
        break mentioned_users if mentioned_users.size >= MAX_MENTIONED_USERS

        user = users[username]
        next if user.blank? || user.id == lounge_post.user_id

        mentioned_users << user_payload(user)
      end
    end

    def mentioned_users_by_username
      return {} if mentioned_usernames.empty?

      User.where(username: mentioned_usernames).index_by(&:username)
    end

    def mentioned_usernames
      @mentioned_usernames ||= lounge_posts.flat_map { |lounge_post| usernames_for(lounge_post) }.uniq
    end

    def usernames_for(lounge_post)
      @usernames_by_lounge_post_id ||= {}
      @usernames_by_lounge_post_id[lounge_post.id] ||= lounge_post.body.to_s
                                                            .scan(USERNAME_PATTERN)
                                                            .flatten
                                                            .uniq
    end

    def user_payload(user)
      {
        id: user.id,
        username: user.username
      }
    end
  end
end

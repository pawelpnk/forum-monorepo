module LoungePosts
  class MentionedUsersContextBuilder
    USERNAME_PATTERN = Mentions::MentionExtractor::USERNAME_PATTERN
    MAX_MENTIONED_USERS = Mentions::MentionExtractor::MAX_MENTIONED_USERS

    def initialize(lounge_posts:)
      @lounge_posts = lounge_posts
    end

    def call
      build_usernames_by_lounge_post_id
      fetch_mentioned_users
      build_context
    end

    private

    attr_reader :lounge_posts, :usernames_by_lounge_post_id, :mentioned_users_by_username

    def build_usernames_by_lounge_post_id
      @usernames_by_lounge_post_id = lounge_posts.each_with_object({}) do |lounge_post, usernames|
        usernames[lounge_post.id] = lounge_post.body.to_s.scan(USERNAME_PATTERN).flatten.uniq
      end
    end

    def fetch_mentioned_users
      @mentioned_users_by_username = LoungePosts::MentionedUsersByUsernameQuery.new(
        usernames: mentioned_usernames
      ).call
    end

    def build_context
      lounge_posts.each_with_object({}) do |lounge_post, mentions|
        mentions[lounge_post.id] = mentioned_users_for(lounge_post)
      end
    end

    def mentioned_users_for(lounge_post)
      usernames_for(lounge_post).each_with_object([]) do |username, mentioned_users|
        break mentioned_users if mention_limit_reached?(mentioned_users)

        user = mentioned_user_for(username)
        next unless include_mentioned_user?(user, lounge_post)

        mentioned_users << user_payload(user)
      end
    end

    def mentioned_usernames
      usernames_by_lounge_post_id.values.flatten.uniq
    end

    def usernames_for(lounge_post)
      usernames_by_lounge_post_id.fetch(lounge_post.id, [])
    end

    def mentioned_user_for(username)
      mentioned_users_by_username[username]
    end

    def include_mentioned_user?(user, lounge_post)
      user.present? && user.id != lounge_post.user_id
    end

    def mention_limit_reached?(mentioned_users)
      mentioned_users.size >= MAX_MENTIONED_USERS
    end

    def user_payload(user)
      {
        id: user.id,
        username: user.username
      }
    end
  end
end

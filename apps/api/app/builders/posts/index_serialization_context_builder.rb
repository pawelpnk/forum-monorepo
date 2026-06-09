module Posts
  class IndexSerializationContextBuilder
    USERNAME_PATTERN = Mentions::MentionExtractor::USERNAME_PATTERN
    MAX_MENTIONED_USERS = Mentions::MentionExtractor::MAX_MENTIONED_USERS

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
      counts = Reaction
        .where(reactable_type: 'Post', reactable_id: post_ids)
        .group(:reactable_id, :kind)
        .count

      post_ids.index_with do |post_id|
        counts.fetch([ post_id, 'like' ], 0) - counts.fetch([ post_id, 'dislike' ], 0)
      end
    end

    def current_user_reactions_by_post_id
      return {} if current_user.blank? || post_ids.empty?

      Reaction
        .where(
          reactable_type: 'Post',
          reactable_id: post_ids,
          user_id: current_user.id
        )
        .pluck(:reactable_id, :kind)
        .to_h
    end

    def bookmarked_post_ids_by_current_user
      return Set.new if current_user.blank? || post_ids.empty?

      Bookmark
        .where(
          bookmarkable_type: 'Post',
          bookmarkable_id: post_ids,
          user_id: current_user.id
        )
        .pluck(:bookmarkable_id)
        .to_set
    end

    def mentioned_users_by_post_id
      users = mentioned_users_by_username

      posts.each_with_object({}) do |post, mentions|
        mentions[post.id] = mentioned_users_for(post, users)
      end
    end

    def mentioned_users_for(post, users)
      usernames_for(post).each_with_object([]) do |username, mentioned_users|
        break mentioned_users if mentioned_users.size >= MAX_MENTIONED_USERS

        user = users[username]
        next if user.blank? || user.id == post.user_id

        mentioned_users << user_payload(user)
      end
    end

    def mentioned_users_by_username
      return {} if mentioned_usernames.empty?

      User.where(username: mentioned_usernames).index_by(&:username)
    end

    def mentioned_usernames
      @mentioned_usernames ||= posts.flat_map { |post| usernames_for(post) }.uniq
    end

    def usernames_for(post)
      @usernames_by_post_id ||= {}
      @usernames_by_post_id[post.id] ||= post.body.to_s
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

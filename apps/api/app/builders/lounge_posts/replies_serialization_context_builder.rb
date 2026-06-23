module LoungePosts
  class RepliesSerializationContextBuilder
    USERNAME_PATTERN = Mentions::MentionExtractor::USERNAME_PATTERN
    MAX_MENTIONED_USERS = Mentions::MentionExtractor::MAX_MENTIONED_USERS

    def initialize(replies:, current_user:)
      @replies = replies
      @current_user = current_user
    end

    def call
      {
        bookmarked_lounge_reply_ids_by_current_user: bookmarked_lounge_reply_ids_by_current_user,
        mentioned_users_by_lounge_reply_id: mentioned_users_by_lounge_reply_id
      }
    end

    private

    attr_reader :replies, :current_user

    def reply_ids
      @reply_ids ||= replies.map(&:id)
    end

    def bookmarked_lounge_reply_ids_by_current_user
      return {} if current_user.blank? || reply_ids.empty?

      Bookmark
        .where(user_id: current_user.id, bookmarkable_type: 'LoungeReply', bookmarkable_id: reply_ids)
        .pluck(:bookmarkable_id)
        .index_with(true)
    end

    def mentioned_users_by_lounge_reply_id
      users = mentioned_users_by_username

      replies.each_with_object({}) do |reply, mentions|
        mentions[reply.id] = mentioned_users_for(reply, users)
      end
    end

    def mentioned_users_for(reply, users)
      usernames_for(reply).each_with_object([]) do |username, mentioned_users|
        break mentioned_users if mentioned_users.size >= MAX_MENTIONED_USERS

        user = users[username]
        next if user.blank? || user.id == reply.user_id

        mentioned_users << user_payload(user)
      end
    end

    def mentioned_users_by_username
      return {} if mentioned_usernames.empty?

      User.where(username: mentioned_usernames).index_by(&:username)
    end

    def mentioned_usernames
      @mentioned_usernames ||= replies.flat_map { |reply| usernames_for(reply) }.uniq
    end

    def usernames_for(reply)
      @usernames_by_lounge_reply_id ||= {}
      @usernames_by_lounge_reply_id[reply.id] ||= reply.body.to_s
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

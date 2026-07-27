module LoungePosts
  class RepliesSerializationContextBuilder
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
      LoungePosts::CurrentUserBookmarkedReplyIdsQuery.new(
        reply_ids: reply_ids,
        current_user: current_user
      ).call
    end

    def mentioned_users_by_lounge_reply_id
      Mentions::MentionedUsersContextBuilder.new(records: replies).call
    end
  end
end

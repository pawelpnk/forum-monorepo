module LoungePosts
  class CurrentUserBookmarkedReplyIdsQuery
    def initialize(reply_ids:, current_user:)
      @reply_ids = reply_ids
      @current_user = current_user
    end

    def call
      return {} if current_user.blank? || reply_ids.empty?

      Bookmark
        .where(user_id: current_user.id, bookmarkable_type: 'LoungeReply', bookmarkable_id: reply_ids)
        .pluck(:bookmarkable_id)
        .index_with(true)
    end

    private

    attr_reader :reply_ids, :current_user
  end
end

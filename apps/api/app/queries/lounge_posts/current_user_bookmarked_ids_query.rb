module LoungePosts
  class CurrentUserBookmarkedIdsQuery
    def initialize(lounge_post_ids:, current_user:)
      @lounge_post_ids = lounge_post_ids
      @current_user = current_user
    end

    def call
      return {} if current_user.blank? || lounge_post_ids.empty?

      Bookmark
        .where(user_id: current_user.id, bookmarkable_type: 'LoungePost', bookmarkable_id: lounge_post_ids)
        .pluck(:bookmarkable_id)
        .index_with(true)
    end

    private

    attr_reader :lounge_post_ids, :current_user
  end
end

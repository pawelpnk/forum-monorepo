module Posts
  class CurrentUserBookmarkedIdsQuery
    def initialize(post_ids:, current_user:)
      @post_ids = post_ids
      @current_user = current_user
    end

    def call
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

    private

    attr_reader :post_ids, :current_user
  end
end

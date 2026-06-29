module Topics
  class CurrentUserBookmarkedIdsQuery
    def initialize(topic_ids:, current_user:)
      @topic_ids = topic_ids
      @current_user = current_user
    end

    def call
      return Set.new if current_user.blank? || topic_ids.empty?

      Bookmark
        .where(
          user_id: current_user.id,
          bookmarkable_type: 'Topic',
          bookmarkable_id: topic_ids
        )
        .pluck(:bookmarkable_id)
        .to_set
    end

    private

    attr_reader :topic_ids, :current_user
  end
end

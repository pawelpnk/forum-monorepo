module Topics
  class IndexSerializationContextBuilder
    def initialize(topics:, current_user:)
      @topics = topics
      @current_user = current_user
    end

    def call
      {
        bookmarked_topic_ids_by_current_user: bookmarked_topic_ids_by_current_user,
        subscribed_topic_ids_by_current_user: subscribed_topic_ids_by_current_user
      }
    end

    private

    attr_reader :topics, :current_user

    def topic_ids
      @topic_ids ||= topics.map(&:id)
    end

    def bookmarked_topic_ids_by_current_user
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

    def subscribed_topic_ids_by_current_user
      return Set.new if current_user.blank? || topic_ids.empty?

      Subscription
        .where(
          user_id: current_user.id,
          subscribable_type: 'Topic',
          subscribable_id: topic_ids
        )
        .pluck(:subscribable_id)
        .to_set
    end
  end
end

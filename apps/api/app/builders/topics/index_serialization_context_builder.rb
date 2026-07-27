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
      Topics::CurrentUserBookmarkedIdsQuery.new(
        topic_ids: topic_ids,
        current_user: current_user
      ).call
    end

    def subscribed_topic_ids_by_current_user
      Topics::CurrentUserSubscribedIdsQuery.new(
        topic_ids: topic_ids,
        current_user: current_user
      ).call
    end
  end
end

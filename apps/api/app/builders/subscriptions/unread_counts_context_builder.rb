module Subscriptions
  class UnreadCountsContextBuilder
    TOPIC_SUBSCRIBABLE_TYPE = 'Topic'
    LOUNGE_POST_SUBSCRIBABLE_TYPE = 'LoungePost'
    private_constant :TOPIC_SUBSCRIBABLE_TYPE, :LOUNGE_POST_SUBSCRIBABLE_TYPE

    def initialize(subscriptions:)
      @subscriptions = subscriptions
    end

    def call
      fetch_unread_counts
      build_context
    end

    private

    attr_reader :subscriptions,
                :topic_counts_by_topic_id,
                :lounge_counts_by_lounge_post_id

    def fetch_unread_counts
      @topic_counts_by_topic_id = Subscriptions::UnreadTopicPostCountsByTopicIdQuery.new(
        subscriptions: topic_subscriptions
      ).call

      @lounge_counts_by_lounge_post_id = Subscriptions::UnreadLoungeReplyCountsByLoungePostIdQuery.new(
        subscriptions: lounge_post_subscriptions
      ).call
    end

    def build_context
      subscriptions.index_with do |subscription|
        unread_count_for(subscription)
      end
    end

    def unread_count_for(subscription)
      case subscription.subscribable_type
      when TOPIC_SUBSCRIBABLE_TYPE
        topic_counts_by_topic_id.fetch(subscription.subscribable_id, 0)
      when LOUNGE_POST_SUBSCRIBABLE_TYPE
        lounge_counts_by_lounge_post_id.fetch(subscription.subscribable_id, 0)
      else
        0
      end
    end

    def topic_subscriptions
      @topic_subscriptions ||= subscriptions.select do |subscription|
        subscription.subscribable_type == TOPIC_SUBSCRIBABLE_TYPE
      end
    end

    def lounge_post_subscriptions
      @lounge_post_subscriptions ||= subscriptions.select do |subscription|
        subscription.subscribable_type == LOUNGE_POST_SUBSCRIBABLE_TYPE
      end
    end
  end
end

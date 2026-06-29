module Subscriptions
  class UnreadLoungeReplyCountsByLoungePostIdQuery
    def initialize(subscriptions:)
      @subscriptions = subscriptions
    end

    def call
      return {} if subscriptions.empty?

      subscriptions.each_with_object({}) do |subscription, counts|
        counts[subscription.subscribable_id] = LoungeReply
          .where(lounge_post_id: subscription.subscribable_id)
          .where('created_at > ?', unread_cutoff(subscription))
          .count
      end
    end

    private

    attr_reader :subscriptions

    def unread_cutoff(subscription)
      subscription.last_seen_at || subscription.created_at || Time.current
    end
  end
end

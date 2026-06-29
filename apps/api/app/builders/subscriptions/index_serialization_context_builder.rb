module Subscriptions
  class IndexSerializationContextBuilder
    def initialize(subscriptions:, current_user:)
      @subscriptions = subscriptions
      @current_user = current_user
    end

    def call
      {
        unread_counts_by_subscription_id: unread_counts_by_subscription_id,
        last_target_urls_by_subscription_id: last_target_urls_by_subscription_id
      }
    end

    private

    attr_reader :subscriptions, :current_user

    def unread_counts_by_subscription_id
      Subscriptions::UnreadCountsContextBuilder.new(
        subscriptions: subscriptions
      ).call
    end

    def last_target_urls_by_subscription_id
      Subscriptions::LastTargetUrlsContextBuilder.new(
        subscriptions: subscriptions
      ).call
    end
  end
end

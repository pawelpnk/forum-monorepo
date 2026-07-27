module Subscriptions
  class GroupedResponseBuilder
    def initialize(subscriptions:)
      @subscriptions = subscriptions
    end

    def call
      {
        topics: items_for('Topic'),
        lounge_posts: items_for('LoungePost')
      }
    end

    private

    attr_reader :subscriptions

    def items_for(type)
      subscriptions.select { |subscription| subscription.subscribable_type == type }.map do |subscription|
        Subscriptions::ItemBuilder.new(
          subscription: subscription,
          context: serialization_context
        ).call
      end
    end

    def serialization_context
      @serialization_context ||= Subscriptions::IndexSerializationContextBuilder.new(
        subscriptions: subscriptions
      ).call
    end
  end
end

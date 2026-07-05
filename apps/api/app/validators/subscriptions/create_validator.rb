module Subscriptions
  class CreateValidator
    def initialize(user:, subscription:)
      @user = user
      @subscription = subscription
    end

    def call
      return unless subscription.new_record?
      return unless Subscription.limit_reached?(user, subscription.subscribable_type)

      raise ForbiddenError, 'Subscription limit reached'
    end

    private

    attr_reader :user, :subscription
  end
end

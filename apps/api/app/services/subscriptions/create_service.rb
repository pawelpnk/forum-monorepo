module Subscriptions
  class CreateService
    Result = Struct.new(:subscription, :status, keyword_init: true)

    def initialize(user:, subscribable_type:, subscribable_id:)
      @user = user
      @subscribable_type = subscribable_type
      @subscribable_id = subscribable_id
    end

    def call
      subscription = user.subscriptions.find_or_initialize_by(subscribable: subscribable)
      status = subscription.new_record? ? :created : :ok

      if subscription.new_record? && Subscription.limit_reached?(user, subscription.subscribable_type)
        raise ForbiddenError, 'Subscription limit reached'
      end

      subscription.last_seen_at ||= Time.current
      subscription.save!

      Result.new(subscription: subscription, status: status)
    end

    private

    attr_reader :user, :subscribable_type, :subscribable_id

    def subscribable
      @subscribable ||= Subscription.find_subscribable!(subscribable_type, subscribable_id)
    end
  end
end

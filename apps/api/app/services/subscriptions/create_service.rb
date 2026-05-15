module Subscriptions
  class CreateService
    Result = Struct.new(:subscription, :status, keyword_init: true)

    def initialize(user:, subscribable_type:, subscribable_id:)
      @user = user
      @subscribable_type = subscribable_type
      @subscribable_id = subscribable_id
    end

    def call
      find_subscribable
      find_subscription
      set_status
      raise_forbidden_error! if new_record_and_limit_reached?

      set_last_seen_at
      subscription_save!

      Result.new(subscription: subscription, status: status)
    end

    private

    attr_reader :user, :subscribable_type, :subscribable_id, :subscribable, :subscription, :status

    def subscribable
      @subscribable ||= Subscription.find_subscribable!(subscribable_type, subscribable_id)
    end

    def find_subscribable
      @subscribable = Subscription.find_subscribable!(subscribable_type, subscribable_id)
    end

    def find_subscription
      @subscription = user.subscriptions.find_or_initialize_by(subscribable: subscribable)
    end

    def set_status
      @status = subscription.new_record? ? :created : :ok
    end

    def raise_forbidden_error!
      raise ForbiddenError, 'Subscription limit reached'
    end

    def new_record_and_limit_reached?
      subscription.new_record? && Subscription.limit_reached?(user, subscription.subscribable_type)
    end

    def set_last_seen_at
      subscription.last_seen_at ||= Time.current
    end

    def subscription_save!
      subscription.save!
    end
  end
end

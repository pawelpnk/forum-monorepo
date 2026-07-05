module Subscriptions
  class CreateResponseService
    def initialize(user:, subscribable_type:, subscribable_id:)
      @user = user
      @subscribable_type = subscribable_type
      @subscribable_id = subscribable_id
    end

    def call
      find_subscribable
      find_subscription
      set_status
      validate_subscription
      set_last_seen_at
      save_subscription!
      build_payload

      response
    end

    private

    attr_reader :user,
                :subscribable_type,
                :subscribable_id,
                :subscribable,
                :subscription,
                :status,
                :payload

    def find_subscribable
      @subscribable = Subscription.find_subscribable!(subscribable_type, subscribable_id)
    end

    def find_subscription
      @subscription = user.subscriptions.find_or_initialize_by(subscribable: subscribable)
    end

    def set_status
      @status = subscription.new_record? ? :created : :ok
    end

    def validate_subscription
      Subscriptions::CreateValidator.new(
        user: user,
        subscription: subscription
      ).call
    end

    def set_last_seen_at
      subscription.last_seen_at ||= Time.current
    end

    def save_subscription!
      subscription.save!
    end

    def build_payload
      @payload = { subscription: Subscriptions::ItemBuilder.new(subscription: subscription).call }
    end

    def response
      { payload: payload, status: status }
    end
  end
end

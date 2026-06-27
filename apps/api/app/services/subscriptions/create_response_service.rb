module Subscriptions
  class CreateResponseService
    def initialize(user:, subscribable_type:, subscribable_id:)
      @user = user
      @subscribable_type = subscribable_type
      @subscribable_id = subscribable_id
    end

    def call
      create_subscription
      build_payload

      {
        payload: payload,
        status: result.status
      }
    end

    private

    attr_reader :user, :subscribable_type, :subscribable_id, :result, :payload

    def create_subscription
      @result = Subscriptions::CreateService.new(
        user: user,
        subscribable_type: subscribable_type,
        subscribable_id: subscribable_id
      ).call
    end

    def build_payload
      @payload = {
        subscription: Subscriptions::ItemBuilder.new(subscription: result.subscription).call
      }
    end
  end
end

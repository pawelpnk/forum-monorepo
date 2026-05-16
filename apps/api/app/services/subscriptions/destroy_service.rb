module Subscriptions
  class DestroyService
    def initialize(user:, subscribable_type:, subscribable_id:)
      @user = user
      @subscribable_type = subscribable_type
      @subscribable_id = subscribable_id
    end

    def call
      user.subscriptions.find_by(subscribable: subscribable)&.destroy!
    end

    private

    attr_reader :user, :subscribable_type, :subscribable_id

    def subscribable
      @subscribable ||= Subscription.find_subscribable!(subscribable_type, subscribable_id)
    end
  end
end

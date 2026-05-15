module Subscriptions
  class MarkSeenService
    def initialize(user:, subscribable_type:, subscribable_id:, last_seen_record_id: nil)
      @user = user
      @subscribable_type = subscribable_type
      @subscribable_id = subscribable_id
      @last_seen_record_id = last_seen_record_id
    end

    def call
      subscription = user.subscriptions.find_by(subscribable: subscribable)
      return unless subscription

      attributes = { last_seen_at: Time.current }
      attributes[:last_seen_record_id] = last_seen_record_id unless last_seen_record_id.nil?

      subscription.update!(attributes)
    end

    private

    attr_reader :user, :subscribable_type, :subscribable_id, :last_seen_record_id

    def subscribable
      @subscribable ||= Subscription.find_subscribable!(subscribable_type, subscribable_id)
    end
  end
end

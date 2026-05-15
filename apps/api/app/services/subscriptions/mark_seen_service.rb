module Subscriptions
  class MarkSeenService
    def initialize(user:, subscribable_type:, subscribable_id:, last_seen_record_id: nil)
      @user = user
      @subscribable_type = subscribable_type
      @subscribable_id = subscribable_id
      @last_seen_record_id = last_seen_record_id
      @attributes = {}
    end

    def call
      find_subscribable
      find_subscription
      return unless subscription

      add_last_seen_at_to_attributes
      set_last_seen_record_id_to_attributes

      subscription_update!
    end

    private

    attr_accessor :attributes
    attr_reader :user, :subscribable_type, :subscribable_id, :last_seen_record_id, :subscribable, :subscription

    def subscribable
      @subscribable ||= Subscription.find_subscribable!(subscribable_type, subscribable_id)
    end

    def find_subscribable
      @subscribable = Subscription.find_subscribable!(subscribable_type, subscribable_id)
    end

    def find_subscription
      @subscription = user.subscriptions.find_by(subscribable: subscribable)
    end

    def add_last_seen_at_to_attributes
      self.attributes = { last_seen_at: Time.current }
    end

    def set_last_seen_record_id_to_attributes
      return if last_seen_record_id.nil?

      attributes[:last_seen_record_id] = last_seen_record_id
    end

    def subscription_update!
      subscription.update!(attributes)
    end
  end
end

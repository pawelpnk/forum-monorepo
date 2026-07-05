module Topics
  class CreateValidator
    DAILY_TOPIC_LIMIT_MESSAGE = 'Daily topic limit reached'.freeze
    SUBSCRIPTION_LIMIT_MESSAGE = 'Subscription limit reached. Unfollow something before creating a new thread.'.freeze

    def initialize(user:)
      @user = user
    end

    def call
      validate_daily_topic_limit
      validate_subscription_limit
    end

    private

    attr_reader :user

    def validate_daily_topic_limit
      return if user.can_create_topic_today?

      raise ForbiddenError, DAILY_TOPIC_LIMIT_MESSAGE
    end

    def validate_subscription_limit
      return unless Subscription.limit_reached?(user, 'Topic')

      raise ForbiddenError, SUBSCRIPTION_LIMIT_MESSAGE
    end
  end
end

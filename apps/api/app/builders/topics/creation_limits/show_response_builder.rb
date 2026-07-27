module Topics
  module CreationLimits
    class ShowResponseBuilder
      def initialize(current_user:)
        @current_user = current_user
      end

      def call
        return unlimited_usage_payload if current_user.admin?

        limited_usage_payload
      end

      private

      attr_reader :current_user

      def unlimited_usage_payload
        {
          limit: nil,
          used: nil,
          remaining: nil,
          unlimited: true
        }
      end

      def limited_usage_payload
        {
          limit: User::DAILY_TOPIC_LIMIT,
          used: current_user.topics_created_today_count,
          remaining: current_user.topics_remaining_today,
          unlimited: false
        }
      end
    end
  end
end

module Users
  module Reactions
    class UpdateValidator
      def initialize(current_user:, profile_user:)
        @current_user = current_user
        @profile_user = profile_user
      end

      def call
        return if profile_user.reactable_by?(current_user)

        raise ForbiddenError, 'You cannot react to yourself'
      end

      private

      attr_reader :current_user, :profile_user
    end
  end
end

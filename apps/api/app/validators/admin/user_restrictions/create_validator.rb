module Admin
  module UserRestrictions
    class CreateValidator
      def initialize(moderator:, user:, duration:)
        @moderator = moderator
        @user = user
        @duration = duration
      end

      def call
        raise_if_restricting_self!
        raise_if_invalid_duration!
      end

      private

      attr_reader :moderator, :user, :duration

      def raise_if_restricting_self!
        return unless user == moderator

        raise ForbiddenError, 'You cannot restrict yourself'
      end

      def raise_if_invalid_duration!
        return if duration.blank?
        return if duration == 'permanent'
        return if Admin::UserRestrictions::CreateService::DURATION_OPTIONS.key?(duration)

        raise ValidationError.new(
          'User restriction is invalid',
          details: { duration: [ 'is invalid' ] }
        )
      end
    end
  end
end

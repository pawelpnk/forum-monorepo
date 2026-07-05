module Messaging
  class ToggleMessageReactionValidator
    def initialize(current_user:, message:)
      @current_user = current_user
      @message = message
    end

    def call
      return unless message.user_id == current_user.id

      raise ForbiddenError, 'You cannot react to your own message'
    end

    private

    attr_reader :current_user, :message
  end
end

module Messaging
  class CreateDirectConversationValidator
    def initialize(current_user:, target_user:)
      @current_user = current_user
      @target_user = target_user
    end

    def call
      return unless target_user == current_user

      raise ForbiddenError, 'You cannot create a direct conversation with yourself'
    end

    private

    attr_reader :current_user, :target_user
  end
end

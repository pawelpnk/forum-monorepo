module Messaging
  class ToggleMessageReactionService
    def initialize(current_user:, message:, kind:)
      @current_user = current_user
      @message = message
      @kind = kind
    end

    def call
      raise ForbiddenError, 'You cannot react to your own message' if message.user == current_user

      reaction = message.message_reactions.find_by(user: current_user, kind: kind)

      if reaction
        reaction.destroy!
      else
        message.message_reactions.create!(user: current_user, kind: kind)
      end

      Messaging::Broadcaster.message_reacted(message.reload)
      message
    end

    private

    attr_reader :current_user, :message, :kind
  end
end

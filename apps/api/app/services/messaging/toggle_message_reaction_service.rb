module Messaging
  class ToggleMessageReactionService
    def initialize(current_user:, message:, kind:)
      @current_user = current_user
      @message = message
      @kind = kind
    end

    def call
      validate_reaction
      find_reaction
      toggle_reaction
      broadcast_message_reacted

      message
    end

    private

    attr_reader :current_user, :message, :kind, :reaction

    def validate_reaction
      Messaging::ToggleMessageReactionValidator.new(
        current_user: current_user,
        message: message
      ).call
    end

    def find_reaction
      @reaction = message.message_reactions.find_by(user: current_user, kind: kind)
    end

    def toggle_reaction
      if reaction
        destroy_reaction
      else
        create_reaction
      end
    end

    def destroy_reaction
      reaction.destroy!
    end

    def create_reaction
      message.message_reactions.create!(user: current_user, kind: kind)
    end

    def broadcast_message_reacted
      Messaging::Broadcaster.message_reacted(message.reload)
    end
  end
end

module Messages
  module Reactions
    class UpdateService
      def initialize(current_user:, conversation_id:, message_id:, kind:)
        @current_user = current_user
        @conversation_id = conversation_id
        @message_id = message_id
        @kind = kind
      end

      def call
        find_message
        toggle_reaction

        updated_message
      end

      private

      attr_reader :current_user, :conversation_id, :message_id, :kind, :message, :updated_message

      def find_message
        @message = Messages::FindForConversationQuery.new(
          user: current_user,
          conversation_id: conversation_id,
          message_id: message_id
        ).call
      end

      def toggle_reaction
        @updated_message = Messaging::ToggleMessageReactionService.new(
          current_user: current_user,
          message: message,
          kind: kind
        ).call
      end
    end
  end
end

module Messages
  module Reactions
    class IndexResponseBuilder
      def initialize(user:, conversation_id:, message_id:)
        @user = user
        @conversation_id = conversation_id
        @message_id = message_id
      end

      def call
        find_message
        load_hearts

        { hearts: hearts }
      end

      private

      attr_reader :user, :conversation_id, :message_id, :message, :hearts

      def find_message
        @message = Messages::FindForConversationQuery.new(
          user: user,
          conversation_id: conversation_id,
          message_id: message_id
        ).call
      end

      def load_hearts
        @hearts = Messages::HeartReactionUsersQuery.new(message: message).call
      end
    end
  end
end

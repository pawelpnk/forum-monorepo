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
        load_heart_users
        build_hearts_payload

        { hearts: hearts }
      end

      private

      attr_reader :user, :conversation_id, :message_id, :message, :heart_users, :hearts

      def find_message
        @message = Messages::FindForConversationQuery.new(
          user: user,
          conversation_id: conversation_id,
          message_id: message_id
        ).call
      end

      def load_heart_users
        @heart_users = Messages::HeartReactionUsersQuery.new(message: message).call
      end

      def build_hearts_payload
        @hearts = heart_users.map do |heart_user|
          {
            id: heart_user.id,
            username: heart_user.username
          }
        end
      end
    end
  end
end

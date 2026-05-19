module Messages
  module ReadReceipts
    class BaseBuilder
      def initialize(message:)
        @message = message
      end

      private

      attr_reader :message

      def memberships
        @memberships ||= loaded_memberships.to_a
      end

      def loaded_memberships
        if conversation_memberships_loaded?
          message.conversation.conversation_memberships
        else
          message.conversation.conversation_memberships.includes(:user)
        end
      end

      def conversation_memberships_loaded?
        message.conversation.association(:conversation_memberships).loaded?
      end

      def message_author?(membership)
        membership.user_id == message.user_id
      end

      def membership_read_message?(membership)
        membership.last_read_message_id.present? && membership.last_read_message_id >= message.id
      end

      def user_payload(user)
        {
          id: user.id,
          username: user.username
        }
      end
    end
  end
end

module Messaging
  class MarkReadService
    def initialize(current_user:, conversation:, message_id:)
      @current_user = current_user
      @conversation = conversation
      @message_id = message_id
    end

    def call
      message = conversation.messages.find(message_id)
      membership = conversation.conversation_memberships.find_by!(user: current_user)

      last_read_message_id = membership.last_read_message_id

      if last_read_message_id.blank? || last_read_message_id < message.id
        membership.update!(last_read_message: message, last_read_at: Time.current)
      else
        membership.update!(last_read_at: Time.current)
      end

      Messaging::Broadcaster.message_read(conversation, current_user, membership.last_read_message_id)
      Messaging::Broadcaster.conversation_updated(conversation) if membership.last_read_message_id != last_read_message_id
      membership
    end

    private

    attr_reader :current_user, :conversation, :message_id
  end
end

module Messaging
  class MarkReadService
    def initialize(current_user:, conversation:, message_id:)
      @current_user = current_user
      @conversation = conversation
      @message_id = message_id
    end

    def call
      find_membership
      find_message
      store_previous_last_read_message_id
      update_membership
      broadcast_message_read
      broadcast_conversation_updated if last_read_message_changed?

      membership
    end

    private

    attr_reader :current_user, :conversation, :message_id, :membership, :message, :previous_last_read_message_id

    def find_membership
      @membership = conversation.conversation_memberships.find_by!(user: current_user)
    end

    def find_message
      @message = conversation.messages.find(message_id)
    end

    def store_previous_last_read_message_id
      @previous_last_read_message_id = membership.last_read_message_id
    end

    def update_membership
      if should_advance_last_read_message?
        advance_last_read_message!
      else
        refresh_last_read_at!
      end
    end

    def should_advance_last_read_message?
      previous_last_read_message_id.blank? || previous_last_read_message_id < message.id
    end

    def advance_last_read_message!
      membership.update!(last_read_message: message, last_read_at: Time.current)
    end

    def refresh_last_read_at!
      membership.update!(last_read_at: Time.current)
    end

    def broadcast_message_read
      Messaging::Broadcaster.message_read(conversation, current_user, membership.last_read_message_id)
    end

    def broadcast_conversation_updated
      Messaging::Broadcaster.conversation_updated(conversation)
    end

    def last_read_message_changed?
      membership.last_read_message_id != previous_last_read_message_id
    end
  end
end

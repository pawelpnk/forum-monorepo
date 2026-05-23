module Messaging
  class CreateMessageService
    def initialize(current_user:, conversation:, body:)
      @current_user = current_user
      @conversation = conversation
      @body = body
    end

    def call
      message = nil

      ActiveRecord::Base.transaction do
        message = conversation.messages.create!(user: current_user, body: body)
        conversation.update!(last_message: message)
        mark_sender_read(message)
      end

      Messaging::Broadcaster.message_created(message)
      Messaging::Broadcaster.conversation_updated(conversation.reload)
      Messaging::NotifyInactiveRecipientsService.new(message: message).call

      message
    end

    private

    attr_reader :current_user, :conversation, :body

    def mark_sender_read(message)
      conversation.conversation_memberships.find_by!(user: current_user).update!(
        last_read_message: message,
        last_read_at: Time.current
      )
    end
  end
end

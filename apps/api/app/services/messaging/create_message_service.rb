module Messaging
  class CreateMessageService
    def initialize(current_user:, conversation:, body:, images: [])
      @current_user = current_user
      @conversation = conversation
      @body = body
      @images = Array(images).compact
    end

    def call
      find_sender_membership
      build_message
      save_message_with_images
      broadcast_message_created
      broadcast_conversation_updated
      notify_inactive_recipients

      message
    end

    private

    attr_reader :current_user, :conversation, :body, :images, :message, :sender_membership

    def find_sender_membership
      @sender_membership = conversation.conversation_memberships.find_by!(user: current_user)
    end

    def build_message
      @message = conversation.messages.new(user: current_user, body: normalized_body)
    end

    def normalized_body
      body.to_s
    end

    def save_message_with_images
      ActiveRecord::Base.transaction do
        Media::AttachImagesService.new(record: message, files: images).call
        message.save!
        update_conversation_last_message
        mark_sender_read
      end
    end

    def update_conversation_last_message
      conversation.update!(last_message: message)
    end

    def mark_sender_read
      sender_membership.update!(
        last_read_message: message,
        last_read_at: Time.current
      )
    end

    def broadcast_message_created
      Messaging::Broadcaster.message_created(message)
    end

    def broadcast_conversation_updated
      Messaging::Broadcaster.conversation_updated(conversation)
    end

    def notify_inactive_recipients
      Messaging::NotifyInactiveRecipientsService.new(message: message).call
    end
  end
end

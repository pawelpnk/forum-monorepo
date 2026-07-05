module Messaging
  class NotifyInactiveRecipientsService
    ACTIVE_READ_WINDOW = 5.minutes

    def initialize(message:)
      @message = message
    end

    def call
      recipient_memberships.find_each do |membership|
        next if active_in_conversation?(membership)

        notification = Notification.find_or_initialize_by(
          recipient: membership.user,
          actor: message.user,
          notifiable: message,
          kind: 'message'
        )
        next unless notification.new_record?

        notification.metadata = notification_metadata
        notification.save!

        Notifications::Publisher.publish_created(notification)
      end
    end

    private

    attr_reader :message

    def recipient_memberships
      message.conversation.conversation_memberships.includes(:user).where.not(user_id: message.user_id)
    end

    def active_in_conversation?(membership)
      return true if membership.last_read_message_id.present? && membership.last_read_message_id >= message.id

      membership.last_read_at.present? && membership.last_read_at >= active_read_cutoff
    end

    def active_read_cutoff
      @active_read_cutoff ||= ACTIVE_READ_WINDOW.ago
    end

    def notification_metadata
      @notification_metadata ||= {
        conversation_id: message.conversation_id,
        message_id: message.id,
        actor_username: message.user.username,
        target_type: 'conversation'
      }
    end
  end
end

module Notifications
  class ReadService
    def initialize(user:, id:)
      @user = user
      @id = id
    end

    def call
      find_notification
      mark_notification_read
      load_unread_count

      {
        notification: notification,
        unread_count: unread_count
      }
    end

    private

    attr_reader :user, :id, :notification, :unread_count

    def find_notification
      @notification = user.received_notifications.includes(:actor).find(id)
    end

    def mark_notification_read
      notification.update!(read_at: Time.current) if notification.read_at.nil?
    end

    def load_unread_count
      @unread_count = Notifications::UnreadCountQuery.new(user: user).call
    end
  end
end

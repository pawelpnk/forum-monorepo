module Notifications
  class Publisher
    def self.publish_created(notification)
      payload = {
        type: 'notification.created',
        notification: NotificationBlueprint.render_as_hash(notification),
        unread_count: notification.recipient.received_notifications.unread.count
      }

      Sidekiq.redis do |redis|
        redis.publish(channel_for(notification.recipient_id), payload.to_json)
      end
    end

    def self.channel_for(recipient_id)
      "notifications:user:#{recipient_id}"
    end
  end
end

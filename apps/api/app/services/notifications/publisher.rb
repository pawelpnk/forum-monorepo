module Notifications
  class Publisher
    def self.publish_created(notification)
      new.publish_created(notification)
    end

    def self.channel_for(recipient_id)
      "notifications:user:#{recipient_id}"
    end

    def initialize(redis: nil)
      @redis = redis
    end

    def publish_created(notification)
      notification = Notification.includes(:actor, :recipient).find(notification.id)

      payload = {
        type: 'notification.created',
        notification: NotificationBlueprint.render_as_hash(notification),
        unread_count: Notifications::UnreadCountQuery.new(user: notification.recipient).call
      }

      publish(self.class.channel_for(notification.recipient_id), payload.to_json)
    end

    private

    attr_reader :redis

    def publish(channel, payload)
      return redis.publish(channel, payload) if redis

      Sidekiq.redis do |redis|
        redis.publish(channel, payload)
      end
    end
  end
end

module Notifications
  class SubscriptionNotifierService
    def initialize(notifiable:)
      @notifiable = notifiable
    end

    def call
      subscriptions.find_each do |subscription|
        next if subscription.user_id == actor_id

        notification = Notification.find_or_initialize_by(
          recipient: subscription.user,
          actor: actor,
          notifiable: notifiable,
          kind: notification_kind
        )
        next unless notification.new_record?

        notification.metadata = metadata_builder.call(subscription: subscription)
        notification.save!

        Notifications::Publisher.publish_created(notification)
      end
    end

    private

    attr_reader :notifiable

    def subscriptions
      subscribable.subscriptions.includes(:user)
    end

    def subscribable
      case notifiable
      when Post
        notifiable.topic
      when LoungeReply
        notifiable.lounge_post
      end
    end

    def actor
      notifiable.user
    end

    def actor_id
      notifiable.user_id
    end

    def notification_kind
      case notifiable
      when Post
        'topic_subscription'
      when LoungeReply
        'lounge_post_subscription'
      end
    end

    def metadata_builder
      @metadata_builder ||= Notifications::SubscriptionMetadataBuilder.new(
        notifiable: notifiable
      )
    end
  end
end

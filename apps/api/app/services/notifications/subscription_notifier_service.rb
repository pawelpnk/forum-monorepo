module Notifications
  class SubscriptionNotifierService
    def initialize(notifiable:)
      @notifiable = notifiable
    end

    def call
      subscriptions.find_each do |subscription|
        next if subscription.user_id == actor.id

        notification = Notification.find_or_initialize_by(
          recipient: subscription.user,
          actor: actor,
          notifiable: notifiable,
          kind: notification_kind
        )
        next unless notification.new_record?

        notification.metadata = metadata(subscription)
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

    def notification_kind
      case notifiable
      when Post
        'topic_subscription'
      when LoungeReply
        'lounge_post_subscription'
      end
    end

    def metadata(subscription)
      case notifiable
      when Post
        topic_metadata(subscription)
      when LoungeReply
        lounge_post_metadata(subscription)
      end
    end

    def topic_metadata(subscription)
      {
        topic_id: notifiable.topic_id,
        post_id: notifiable.id,
        post_page: forum_post_page,
        target_url: forum_post_target_url,
        unread_count: subscription.unread_count,
        actor_username: actor.username,
        target_type: 'forum_post'
      }
    end

    def forum_post_page
      @forum_post_page ||= Posts::PageForPostQuery.new(post: notifiable).call
    end

    def forum_post_target_url
      @forum_post_target_url ||= Posts::TargetUrlBuilder.new(post: notifiable).call
    end

    def lounge_post_metadata(subscription)
      {
        lounge_post_id: notifiable.lounge_post_id,
        lounge_reply_id: notifiable.id,
        unread_count: subscription.unread_count,
        actor_username: actor.username,
        target_type: 'lounge_reply'
      }
    end
  end
end

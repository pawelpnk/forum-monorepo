module Notifications
  class SubscriptionMetadataBuilder
    def initialize(notifiable:)
      @notifiable = notifiable
    end

    def call(subscription:)
      case notifiable
      when Post
        topic_metadata(subscription)
      when LoungeReply
        lounge_post_metadata(subscription)
      end
    end

    private

    attr_reader :notifiable

    def actor
      notifiable.user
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

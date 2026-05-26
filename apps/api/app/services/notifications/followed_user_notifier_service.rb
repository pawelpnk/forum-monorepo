module Notifications
  class FollowedUserNotifierService
    def initialize(notifiable:)
      @notifiable = notifiable
    end

    def call
      actor.followed_relationships.includes(:follower).find_each do |follow|
        recipient = follow.follower
        next if recipient == actor

        notification = Notification.find_or_initialize_by(
          recipient: recipient,
          actor: actor,
          notifiable: notifiable,
          kind: 'followed_user_post'
        )
        next unless notification.new_record?

        notification.metadata = metadata
        notification.save!

        Notifications::Publisher.publish_created(notification)
      end
    end

    private

    attr_reader :notifiable

    def actor
      notifiable.user
    end

    def metadata
      case notifiable
      when Post
        forum_post_metadata
      when LoungePost
        lounge_post_metadata
      end
    end

    def forum_post_metadata
      {
        post_id: notifiable.id,
        topic_id: notifiable.topic_id,
        post_page: forum_post_page,
        target_url: forum_post_target_url,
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

    def lounge_post_metadata
      {
        lounge_post_id: notifiable.id,
        actor_username: actor.username,
        target_type: 'lounge_post'
      }
    end
  end
end

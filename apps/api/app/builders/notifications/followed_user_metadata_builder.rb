module Notifications
  class FollowedUserMetadataBuilder
    def initialize(notifiable:)
      @notifiable = notifiable
    end

    def call
      case notifiable
      when Post
        forum_post_metadata
      when LoungePost
        lounge_post_metadata
      end
    end

    private

    attr_reader :notifiable

    def actor
      notifiable.user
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
      Posts::PageForPostQuery.new(post: notifiable).call
    end

    def forum_post_target_url
      Posts::TargetUrlBuilder.new(post: notifiable).call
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

module Notifications
  class MentionMetadataBuilder
    def initialize(notifiable:)
      @notifiable = notifiable
    end

    def call
      case notifiable
      when Post
        post_metadata
      when LoungePost
        lounge_post_metadata
      when LoungeReply
        lounge_reply_metadata
      else
        {}
      end
    end

    private

    attr_reader :notifiable

    def post_metadata
      {
        topic_id: notifiable.topic_id,
        post_id: notifiable.id,
        post_page: post_page,
        target_url: post_target_url,
        excerpt: notifiable.body.truncate(120),
        actor_username: notifiable.user.username
      }
    end

    def post_page
      @post_page ||= Posts::PageForPostQuery.new(post: notifiable).call
    end

    def post_target_url
      @post_target_url ||= Posts::TargetUrlBuilder.new(post: notifiable).call
    end

    def lounge_post_metadata
      {
        lounge_post_id: notifiable.id,
        excerpt: notifiable.body.truncate(120),
        actor_username: notifiable.user.username,
        target_type: 'lounge_post'
      }
    end

    def lounge_reply_metadata
      {
        lounge_post_id: notifiable.lounge_post_id,
        lounge_reply_id: notifiable.id,
        excerpt: notifiable.body.truncate(120),
        actor_username: notifiable.user.username,
        target_type: 'lounge_reply'
      }
    end
  end
end

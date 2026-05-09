module Mentions
  class MentionNotifierService
    def initialize(notifiable:)
      @notifiable = notifiable
    end

    def call
      mentioned_users.each do |mentioned_user|
        notification = Notification.find_or_initialize_by(
          recipient: mentioned_user,
          actor: author,
          notifiable: notifiable,
          kind: 'mention'
        )
        next unless notification.new_record?

        notification.metadata = metadata
        notification.save!

        Notifications::Publisher.publish_created(notification)
      end
    end

    private

    attr_reader :notifiable

    def mentioned_users
      notifiable.mentioned_users
    end

    def author
      notifiable.user
    end

    def metadata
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

    def post_metadata
      {
        topic_id: notifiable.topic_id,
        post_id: notifiable.id,
        excerpt: notifiable.body.truncate(120),
        actor_username: author.username
      }
    end

    def lounge_post_metadata
      {
        lounge_post_id: notifiable.id,
        excerpt: notifiable.body.truncate(120),
        actor_username: author.username,
        target_type: 'lounge_post'
      }
    end

    def lounge_reply_metadata
      {
        lounge_post_id: notifiable.lounge_post_id,
        lounge_reply_id: notifiable.id,
        excerpt: notifiable.body.truncate(120),
        actor_username: author.username,
        target_type: 'lounge_reply'
      }
    end
  end
end

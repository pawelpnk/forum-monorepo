module Notifications
  class LoungeReplyNotifierService
    def initialize(lounge_reply:)
      @lounge_reply = lounge_reply
    end

    def call
      return if lounge_reply.user == lounge_post.user

      notification = Notification.find_or_initialize_by(
        recipient: lounge_post.user,
        actor: lounge_reply.user,
        notifiable: lounge_reply,
        kind: 'reply'
      )
      return unless notification.new_record?

      notification.metadata = metadata
      notification.save!

      Notifications::Publisher.publish_created(notification)
    end

    private

    attr_reader :lounge_reply

    def lounge_post
      lounge_reply.lounge_post
    end

    def metadata
      {
        lounge_post_id: lounge_post.id,
        lounge_reply_id: lounge_reply.id,
        excerpt: lounge_reply.body.truncate(120),
        actor_username: lounge_reply.user.username,
        target_type: 'lounge_reply'
      }
    end
  end
end

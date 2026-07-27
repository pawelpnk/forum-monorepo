module Notifications
  class LoungeReplyNotifierService
    def initialize(lounge_reply:)
      @lounge_reply = lounge_reply
    end

    def call
      return if reply_to_own_post?

      notification = Notification.find_or_initialize_by(
        recipient: lounge_post.user,
        actor: lounge_reply.user,
        notifiable: lounge_reply,
        kind: 'reply'
      )
      return unless notification.new_record?

      notification.metadata = lounge_reply_metadata
      notification.save!

      Notifications::Publisher.publish_created(notification)
    end

    private

    attr_reader :lounge_reply

    def lounge_post
      lounge_reply.lounge_post
    end

    def reply_to_own_post?
      lounge_reply.user_id == lounge_post.user_id
    end

    def lounge_reply_metadata
      Notifications::LoungeReplyMetadataBuilder.new(lounge_reply: lounge_reply).call
    end
  end
end

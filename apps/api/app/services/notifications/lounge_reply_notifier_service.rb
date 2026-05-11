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

      notification.metadata = Notifications::LoungeReplyMetadataBuilder.new(lounge_reply: lounge_reply).call
      notification.save!

      Notifications::Publisher.publish_created(notification)
    end

    private

    attr_reader :lounge_reply

    def lounge_post
      lounge_reply.lounge_post
    end
  end
end

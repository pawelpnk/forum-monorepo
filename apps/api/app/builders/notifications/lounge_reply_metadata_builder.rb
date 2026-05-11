module Notifications
  class LoungeReplyMetadataBuilder
    def initialize(lounge_reply:)
      @lounge_reply = lounge_reply
    end

    def call
      {
        lounge_post_id: lounge_reply.lounge_post.id,
        lounge_reply_id: lounge_reply.id,
        excerpt: lounge_reply.body.truncate(120),
        actor_username: lounge_reply.user.username,
        target_type: 'lounge_reply'
      }
    end

    private

    attr_reader :lounge_reply
  end
end

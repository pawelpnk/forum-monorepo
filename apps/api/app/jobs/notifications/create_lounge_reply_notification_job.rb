module Notifications
  class CreateLoungeReplyNotificationJob
    include Sidekiq::Job

    def perform(lounge_reply_id)
      lounge_reply = LoungeReply.includes(:user, lounge_post: :user).find(lounge_reply_id)

      Notifications::LoungeReplyNotifierService.new(lounge_reply: lounge_reply).call
    end
  end
end

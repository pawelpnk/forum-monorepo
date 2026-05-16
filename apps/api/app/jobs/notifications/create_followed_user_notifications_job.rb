module Notifications
  class CreateFollowedUserNotificationsJob
    include Sidekiq::Job

    def perform(record_type, record_id)
      notifiable = notification_scope(record_type).find(record_id)

      Notifications::FollowedUserNotifierService.new(notifiable: notifiable).call
    end

    private

    def notification_scope(record_type)
      case record_type
      when 'Post'
        Post.includes(:user, :topic)
      when 'LoungePost'
        LoungePost.includes(:user)
      else
        raise ActiveRecord::RecordNotFound.new("Unknown followed user notification #{record_type}", record_type)
      end
    end
  end
end

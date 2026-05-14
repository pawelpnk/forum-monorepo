module Notifications
  class CreateSubscriptionNotificationsJob
    include Sidekiq::Job

    def perform(record_type, record_id)
      notifiable = notification_scope(record_type).find(record_id)

      Notifications::SubscriptionNotifierService.new(notifiable: notifiable).call
    end

    private

    def notification_scope(record_type)
      case record_type
      when 'Post'
        Post.includes(:user, topic: :subscriptions)
      when 'LoungeReply'
        LoungeReply.includes(:user, lounge_post: :subscriptions)
      else
        raise ActiveRecord::RecordNotFound.new("Unknown subscribable notification #{record_type}", record_type)
      end
    end
  end
end

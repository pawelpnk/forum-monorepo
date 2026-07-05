module Notifications
  class FollowedUserNotifierService
    def initialize(notifiable:)
      @notifiable = notifiable
    end

    def call
      actor.followed_relationships.includes(:follower).find_each do |follow|
        recipient = follow.follower
        next if recipient == actor

        notification = Notification.find_or_initialize_by(
          recipient: recipient,
          actor: actor,
          notifiable: notifiable,
          kind: 'followed_user_post'
        )
        next unless notification.new_record?

        notification.metadata = notification_metadata
        notification.save!

        Notifications::Publisher.publish_created(notification)
      end
    end

    private

    attr_reader :notifiable

    def actor
      notifiable.user
    end

    def notification_metadata
      @notification_metadata ||= Notifications::FollowedUserMetadataBuilder.new(
        notifiable: notifiable
      ).call
    end
  end
end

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

        notification.metadata = mention_metadata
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

    def mention_metadata
      @mention_metadata ||= Notifications::MentionMetadataBuilder.new(
        notifiable: notifiable
      ).call
    end
  end
end

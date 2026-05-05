module Mentions
  class PostMentionNotifierService
    def initialize(post:)
      @post = post
    end

    def call
      mentioned_users.each do |mentioned_user|
        notification = Notification.find_or_initialize_by(
          recipient: mentioned_user,
          actor: post.user,
          notifiable: post,
          kind: 'mention'
        )
        next unless notification.new_record?

        notification.metadata = metadata
        notification.save!

        Notifications::Publisher.publish_created(notification)
      end
    end

    private

    attr_reader :post

    def mentioned_users
      Mentions::PostMentionExtractor.new(body: post.body, author: post.user).call
    end

    def metadata
      {
        topic_id: post.topic_id,
        post_id: post.id,
        excerpt: post.body.truncate(120),
        actor_username: post.user.username
      }
    end
  end
end

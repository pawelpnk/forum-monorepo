module MentionableRecord
  extend ActiveSupport::Concern

  included do
    after_create_commit :enqueue_mention_notifications
  end

  def mentioned_users
    Mentions::MentionExtractor.new(body: body, author: user).call
  end

  private

  def enqueue_mention_notifications
    return unless body.to_s.match?(Mentions::MentionExtractor::USERNAME_PATTERN)

    Notifications::CreateMentionNotificationsJob.perform_async(self.class.name, id)
  end
end

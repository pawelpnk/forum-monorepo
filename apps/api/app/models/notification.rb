class Notification < ApplicationRecord
  belongs_to :recipient, class_name: 'User'
  belongs_to :actor, class_name: 'User'
  belongs_to :notifiable, polymorphic: true

  enum :kind, {
    mention: 'mention',
    reply: 'reply',
    topic_subscription: 'topic_subscription',
    lounge_post_subscription: 'lounge_post_subscription',
    followed_user_post: 'followed_user_post',
    message: 'message',
    content_report: 'content_report'
  }, validate: true

  scope :unread, -> { where(read_at: nil) }
end

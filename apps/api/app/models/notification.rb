class Notification < ApplicationRecord
  belongs_to :recipient, class_name: 'User'
  belongs_to :actor, class_name: 'User'
  belongs_to :notifiable, polymorphic: true

  enum :kind, {
    mention: 'mention',
    reply: 'reply'
  }, validate: true

  scope :unread, -> { where(read_at: nil) }
end

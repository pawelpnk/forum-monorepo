class MessageReaction < ApplicationRecord
  belongs_to :message
  belongs_to :user

  enum :kind, {
    heart: 'heart'
  }, validate: true

  validates :kind, presence: true
  validates :user_id, uniqueness: { scope: [ :message_id, :kind ] }
  validate :reactor_is_conversation_member

  private

  def reactor_is_conversation_member
    return if message.blank? || user.blank?
    return if message.conversation.member?(user)

    errors.add(:user, 'must be a member of the conversation')
  end
end

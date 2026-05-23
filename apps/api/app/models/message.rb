class Message < ApplicationRecord
  belongs_to :conversation
  belongs_to :user

  has_many :message_reactions, dependent: :destroy
  has_many :notifications, as: :notifiable, dependent: :destroy

  validates :body, presence: true, length: { maximum: 5_000 }
  validate :sender_is_conversation_member

  def heart_count
    message_reactions.heart.count
  end

  def hearted_by?(user)
    return false unless user

    message_reactions.heart.exists?(user: user)
  end

  private

  def sender_is_conversation_member
    return if conversation.blank? || user.blank?
    return if conversation.member?(user)

    errors.add(:user, 'must be a member of the conversation')
  end
end

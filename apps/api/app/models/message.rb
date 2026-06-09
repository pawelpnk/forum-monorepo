class Message < ApplicationRecord
  belongs_to :conversation
  belongs_to :user

  has_many_attached :images
  has_many :message_reactions, dependent: :destroy
  has_many :notifications, as: :notifiable, dependent: :destroy

  validates :body, length: { maximum: 5_000 }, allow_blank: true
  validate :body_or_images_present
  validate :sender_is_conversation_member

  def heart_count
    return message_reactions.count(&:heart?) if message_reactions.loaded?

    message_reactions.heart.count
  end

  def hearted_by?(user)
    return false unless user
    if message_reactions.loaded?
      return message_reactions.any? { |reaction| reaction.heart? && reaction.user_id == user.id }
    end

    message_reactions.heart.exists?(user: user)
  end

  private

  def body_or_images_present
    return if body.present? || images.attached? || image_attachments_pending?

    errors.add(:body, 'or image must be present')
  end

  def image_attachments_pending?
    attachment_changes['images'].present?
  end

  def sender_is_conversation_member
    return if conversation.blank? || user.blank?
    return if conversation.member?(user)

    errors.add(:user, 'must be a member of the conversation')
  end
end

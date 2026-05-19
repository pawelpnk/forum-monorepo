class ConversationMembership < ApplicationRecord
  belongs_to :conversation
  belongs_to :user
  belongs_to :last_read_message, class_name: 'Message', optional: true

  validates :user_id, uniqueness: { scope: :conversation_id }
  validate :last_read_message_belongs_to_conversation

  private

  def last_read_message_belongs_to_conversation
    return unless last_read_message
    return if last_read_message.conversation_id == conversation_id

    errors.add(:last_read_message, 'must belong to the conversation')
  end
end

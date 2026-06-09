class Conversation < ApplicationRecord
  MIN_ROOM_MEMBERS = 2
  MAX_ROOM_MEMBERS = 10
  DIRECT_MEMBERS = 2

  belongs_to :created_by, class_name: 'User'
  belongs_to :last_message, class_name: 'Message', optional: true

  has_many :conversation_memberships, dependent: :destroy
  has_many :users, through: :conversation_memberships
  has_many :messages, dependent: :destroy

  enum :kind, {
    direct: 'direct',
    room: 'room'
  }, validate: true

  validates :kind, presence: true
  validate :member_count_matches_kind
  validate :members_are_unique

  def member?(user)
    return false unless user

    conversation_memberships.exists?(user: user)
  end

  def membership_for(user)
    return nil unless user
    if conversation_memberships.loaded?
      return conversation_memberships.find { |membership| membership.user_id == user.id }
    end

    conversation_memberships.find_by(user: user)
  end

  def can_add_members?(user)
    room? && created_by == user
  end

  def display_title_for(user)
    return title if title.present?

    visible_users = users.to_a
    visible_users = visible_users.reject { |participant| participant.id == user&.id } if direct?

    visible_users.map(&:username).join(', ')
  end

  private

  def member_count_matches_kind
    return if membership_count.zero?

    if direct? && membership_count != DIRECT_MEMBERS
      errors.add(:conversation_memberships, 'must include exactly 2 members for direct conversations')
    end

    if room? && !membership_count.between?(MIN_ROOM_MEMBERS, MAX_ROOM_MEMBERS)
      errors.add(:conversation_memberships, 'must include 2 to 10 members for room conversations')
    end
  end

  def members_are_unique
    user_ids = membership_user_ids
    return if user_ids.uniq.size == user_ids.size

    errors.add(:conversation_memberships, 'cannot include duplicate users')
  end

  def membership_count
    membership_user_ids.uniq.size
  end

  def membership_user_ids
    if new_record? || conversation_memberships.loaded?
      conversation_memberships.reject(&:marked_for_destruction?).filter_map(&:user_id)
    else
      conversation_memberships.distinct.pluck(:user_id)
    end
  end
end

class UserFollow < ApplicationRecord
  MAX_FOLLOWING = 20

  belongs_to :follower, class_name: 'User'
  belongs_to :followed, class_name: 'User'

  validates :followed_id, uniqueness: { scope: :follower_id }
  validate :cannot_follow_self
  validate :within_follow_limit, on: :create

  def self.limit_reached?(user)
    user.following_relationships.count >= MAX_FOLLOWING
  end

  private

  def cannot_follow_self
    return unless follower_id.present? && follower_id == followed_id

    errors.add(:followed, 'You cannot follow yourself')
  end

  def within_follow_limit
    return unless follower
    return unless self.class.limit_reached?(follower)

    errors.add(:base, 'User follow limit reached')
  end
end

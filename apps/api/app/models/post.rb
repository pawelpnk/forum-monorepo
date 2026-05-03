class Post < ApplicationRecord
  belongs_to :topic
  belongs_to :user
  has_many :reactions, as: :reactable, dependent: :destroy

  validates :body, presence: true, length: { minimum: 1, maximum: 10_000 }

  def editable_by?(user)
    return false unless user
    return true if user.admin?
    return false unless user == self.user

    created_at >= 15.minutes.ago
  end

  def reaction_score
    reactions.like.count - reactions.dislike.count
  end

  def reaction_for(user)
    return nil unless user

    reactions.find_by(user: user)&.kind
  end

  def reactable_by?(user)
    return false unless user

    user != self.user
  end
end

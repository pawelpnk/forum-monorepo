class Post < ApplicationRecord
  belongs_to :topic
  belongs_to :user

  validates :body, presence: true, length: { minimum: 1, maximum: 10_000 }

  def editable_by?(user)
    return false unless user
    return true if user.admin?
    return false unless user == self.user

    created_at >= 15.minutes.ago
  end
end

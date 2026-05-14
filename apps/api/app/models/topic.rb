class Topic < ApplicationRecord
  include SearchableRecord

  belongs_to :category
  belongs_to :user
  has_many :posts, dependent: :destroy
  has_many :bookmarks, as: :bookmarkable, dependent: :destroy
  has_many :subscriptions, as: :subscribable, dependent: :destroy

  validates :title, presence: true

  scope :created_today, -> {
    where(created_at: Time.current.all_day)
  }

  def bookmarked_by?(user)
    return false unless user

    user.bookmarked?(self)
  end

  def bookmarkable_by?(user)
    user.present?
  end

  def subscribed_by?(user)
    return false unless user

    user.subscribed?(self)
  end

  def subscribable_by?(user)
    user.present?
  end
end

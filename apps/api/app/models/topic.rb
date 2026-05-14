class Topic < ApplicationRecord
  include SearchableRecord

  belongs_to :category
  belongs_to :user
  has_many :posts, dependent: :destroy

  validates :title, presence: true

  scope :created_today, -> {
    where(created_at: Time.current.all_day)
  }
end

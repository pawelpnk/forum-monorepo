class PollOption < ApplicationRecord
  MAX_BODY_LENGTH = 100

  belongs_to :poll
  has_many :poll_votes, dependent: :destroy

  validates :body, presence: true, length: { maximum: MAX_BODY_LENGTH }
  validates :position, presence: true, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
end

class PollVote < ApplicationRecord
  belongs_to :poll
  belongs_to :poll_option
  belongs_to :user

  validates :user_id, uniqueness: { scope: :poll_id, message: 'has already voted in this poll' }
  validate :poll_is_active
  validate :poll_option_belongs_to_poll

  private

  def poll_is_active
    return unless poll&.expired?

    errors.add(:poll, 'has ended')
  end

  def poll_option_belongs_to_poll
    return unless poll && poll_option
    return if poll_option.poll_id == poll_id

    errors.add(:poll_option, 'must belong to poll')
  end
end

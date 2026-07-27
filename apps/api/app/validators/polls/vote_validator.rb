module Polls
  class VoteValidator
    def initialize(poll:, user:)
      @poll = poll
      @user = user
    end

    def call
      validate_poll_active
      validate_user_has_not_voted
    end

    private

    attr_reader :poll, :user

    def validate_poll_active
      return if poll.active?

      raise ForbiddenError.new(
        'This poll has ended',
        code: 'poll_closed'
      )
    end

    def validate_user_has_not_voted
      return unless poll.voted_by?(user)

      raise ForbiddenError.new(
        'You have already voted in this poll',
        code: 'poll_already_voted'
      )
    end
  end
end

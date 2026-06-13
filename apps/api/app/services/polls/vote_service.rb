module Polls
  class VoteService
    def initialize(poll:, user:, poll_option_id:)
      @poll = poll
      @user = user
      @poll_option_id = poll_option_id
    end

    def call
      raise_if_poll_closed!
      find_poll_option
      raise_if_already_voted!
      validate_option_belongs_to_poll!
      create_vote!

      poll
    end

    private

    attr_reader :poll, :user, :poll_option_id, :poll_option

    def raise_if_poll_closed!
      return if poll.active?

      raise ForbiddenError.new(
        'This poll has ended',
        code: 'poll_closed'
      )
    end

    def find_poll_option
      @poll_option = PollOption.find(poll_option_id)
    end

    def raise_if_already_voted!
      return unless poll.voted_by?(user)

      raise ForbiddenError.new(
        'You have already voted in this poll',
        code: 'poll_already_voted'
      )
    end

    def validate_option_belongs_to_poll!
      return if poll_option.poll_id == poll.id

      raise ActiveRecord::RecordNotFound.new('Poll option not found', 'PollOption')
    end

    def create_vote!
      poll.poll_votes.create!(poll_option: poll_option, user: user)
    end
  end
end

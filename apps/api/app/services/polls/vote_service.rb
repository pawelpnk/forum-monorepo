module Polls
  class VoteService
    def initialize(poll_id:, user:, poll_option_id:)
      @poll_id = poll_id
      @user = user
      @poll_option_id = poll_option_id
    end

    def call
      find_poll
      find_poll_option
      validate_vote
      create_vote!

      poll.reload
    end

    private

    attr_reader :poll_id, :user, :poll_option_id, :poll, :poll_option

    def find_poll
      @poll = Poll.find(poll_id)
    end

    def find_poll_option
      @poll_option = poll.poll_options.find(poll_option_id)
    end

    def validate_vote
      Polls::VoteValidator.new(
        poll: poll,
        user: user
      ).call
    end

    def create_vote!
      poll.poll_votes.create!(poll_option: poll_option, user: user)
    end
  end
end

module Polls
  class CurrentUserVoteQuery
    def initialize(poll:, current_user:)
      @poll = poll
      @current_user = current_user
    end

    def call
      return nil if current_user.blank?
      return loaded_user_vote if poll.poll_votes.loaded?

      poll.vote_for(current_user)
    end

    private

    attr_reader :poll, :current_user

    def loaded_user_vote
      poll.poll_votes.find { |vote| vote.user_id == current_user.id }
    end
  end
end

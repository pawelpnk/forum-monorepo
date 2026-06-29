module Polls
  class VoteCountsQuery
    def initialize(poll:)
      @poll = poll
    end

    def call
      return loaded_vote_counts if poll.poll_votes.loaded?

      poll.poll_votes.group(:poll_option_id).count
    end

    private

    attr_reader :poll

    def loaded_vote_counts
      poll.poll_votes.each_with_object(Hash.new(0)) do |vote, counts|
        counts[vote.poll_option_id] += 1
      end
    end
  end
end

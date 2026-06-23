module Polls
  class PayloadBuilder
    def initialize(poll:, current_user:)
      @poll = poll
      @current_user = current_user
    end

    def call
      find_vote_counts
      find_user_vote
      build_payload
    end

    private

    attr_reader :poll, :current_user, :vote_counts, :user_vote

    def find_vote_counts
      @vote_counts =
        if poll.poll_votes.loaded?
          loaded_vote_counts
        else
          poll.poll_votes.group(:poll_option_id).count
        end
    end

    def loaded_vote_counts
      poll.poll_votes.each_with_object(Hash.new(0)) do |vote, counts|
        counts[vote.poll_option_id] += 1
      end
    end

    def find_user_vote
      @user_vote = current_user_vote
    end

    def current_user_vote
      return nil if current_user.blank?
      return loaded_user_vote if poll.poll_votes.loaded?

      poll.vote_for(current_user)
    end

    def loaded_user_vote
      poll.poll_votes.find { |vote| vote.user_id == current_user.id }
    end

    def build_payload
      expired = poll.expired?

      {
        id: poll.id,
        question: poll.question,
        created_at: poll.created_at,
        closes_at: poll.closes_at,
        expired: expired,
        can_vote: current_user.present? && !expired && user_vote.blank?,
        total_votes: total_votes,
        user_voted: user_vote.present?,
        user_vote_option_id: user_vote&.poll_option_id,
        options: options_payload
      }
    end

    def total_votes
      @total_votes ||= vote_counts.values.sum
    end

    def options_payload
      poll.poll_options.map do |option|
        option_payload(option)
      end
    end

    def option_payload(option)
      count = vote_counts.fetch(option.id, 0)

      {
        id: option.id,
        body: option.body,
        position: option.position,
        votes_count: count,
        percentage: percentage_for(count)
      }
    end

    def percentage_for(count)
      return 0 if total_votes.zero?

      ((count.to_f / total_votes) * 100).round
    end
  end
end

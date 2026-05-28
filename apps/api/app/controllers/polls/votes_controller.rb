module Polls
  class VotesController < ApplicationController
    before_action :authenticate_user!

    def create
      updated_poll = Polls::VoteService.new(
        poll: poll,
        user: current_user,
        poll_option_id: vote_params[:poll_option_id]
      ).call

      render_payload(
        {
          poll: Polls::PayloadBuilder.new(
            poll: updated_poll.reload,
            current_user: current_user
          ).call
        },
        status: :created
      )
    end

    private

    def poll
      @poll ||= Poll.includes(:poll_options, :poll_votes).find(params[:poll_id])
    end

    def vote_params
      params.require(:vote).permit(:poll_option_id)
    end
  end
end

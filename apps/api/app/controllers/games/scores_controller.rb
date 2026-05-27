module Games
  class ScoresController < ApplicationController
    before_action :authenticate_user!

    def create
      score = Games::SubmitScoreService.new(
        user: current_user,
        game_key: params[:game_key],
        attributes: score_params.to_h.symbolize_keys
      ).call

      render_payload(
        Games::ScoreSubmissionResponseBuilder.new(score: score, user: current_user).call,
        status: :created
      )
    end

    private

    def score_params
      params.require(:score).permit(:score, :duration_ms, metadata: {})
    end
  end
end

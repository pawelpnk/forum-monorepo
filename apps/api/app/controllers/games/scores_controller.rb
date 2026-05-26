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
        {
          score: Games::ScorePayloadBuilder.new(score: score).call,
          leaderboard: leaderboard_payload,
          personal_best: Games::PersonalBestQuery.new(user: current_user, game_key: params[:game_key]).call
        },
        status: :created
      )
    end

    private

    def score_params
      params.require(:score).permit(:score, :duration_ms, metadata: {})
    end

    def leaderboard_payload
      scores = Games::LeaderboardQuery.new(game_key: params[:game_key]).call

      Games::LeaderboardItemBuilder.new(scores: scores).call
    end
  end
end

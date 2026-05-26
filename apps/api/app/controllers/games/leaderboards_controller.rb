module Games
  class LeaderboardsController < ApplicationController
    DEFAULT_LIMIT = 10

    def show
      scores = Games::LeaderboardQuery.new(
        game_key: params[:game_key],
        limit: params[:limit] || DEFAULT_LIMIT
      ).call

      render_payload(
        {
          game_key: params[:game_key],
          leaderboard: Games::LeaderboardItemBuilder.new(scores: scores).call,
          personal_best: Games::PersonalBestQuery.new(user: current_user, game_key: params[:game_key]).call
        }
      )
    end
  end
end

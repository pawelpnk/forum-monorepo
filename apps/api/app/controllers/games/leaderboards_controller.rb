module Games
  class LeaderboardsController < ApplicationController
    def show
      render_payload(
        Games::LeaderboardResponseBuilder.new(
          game_key: params[:game_key],
          user: current_user,
          limit: params[:limit]
        ).call
      )
    end
  end
end

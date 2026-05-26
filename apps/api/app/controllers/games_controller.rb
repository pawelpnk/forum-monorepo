class GamesController < ApplicationController
  GAME_KEYS = %w[snake tetris].freeze
  SUMMARY_LIMIT = 5

  def index
    render_payload(
      {
        games: GAME_KEYS.map { |game_key| summary_for(game_key) }
      }
    )
  end

  private

  def summary_for(game_key)
    scores = Games::LeaderboardQuery.new(game_key: game_key, limit: SUMMARY_LIMIT).call

    {
      game_key: game_key,
      leaderboard: Games::LeaderboardItemBuilder.new(scores: scores).call,
      personal_best: Games::PersonalBestQuery.new(user: current_user, game_key: game_key).call
    }
  end
end

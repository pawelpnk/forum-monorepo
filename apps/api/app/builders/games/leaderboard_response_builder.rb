module Games
  class LeaderboardResponseBuilder
    def initialize(game_key:, user:, limit: Games::LeaderboardQuery::DEFAULT_LIMIT)
      @game_key = game_key.to_s
      @user = user
      @limit = limit.nil? ? Games::LeaderboardQuery::DEFAULT_LIMIT : limit
    end

    def call
      find_scores
      build_payload
    end

    private

    attr_reader :game_key, :user, :limit, :scores

    def find_scores
      @scores = Games::LeaderboardQuery.new(game_key: game_key, limit: limit).call
    end

    def build_payload
      {
        game_key: game_key,
        leaderboard: leaderboard_payload,
        personal_best: personal_best
      }
    end

    def leaderboard_payload
      Games::LeaderboardItemBuilder.new(scores: scores).call
    end

    def personal_best
      Games::PersonalBestQuery.new(user: user, game_key: game_key).call
    end
  end
end

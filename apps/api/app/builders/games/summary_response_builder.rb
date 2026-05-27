module Games
  class SummaryResponseBuilder
    DEFAULT_LIMIT = 5

    def initialize(user:, game_keys: GameScore::GAME_KEYS, limit: DEFAULT_LIMIT)
      @user = user
      @game_keys = game_keys
      @limit = limit
    end

    def call
      build_game_summaries
      build_payload
    end

    private

    attr_reader :user, :game_keys, :limit, :game_summaries

    def build_game_summaries
      @game_summaries = game_keys.map do |game_key|
        game_summary(game_key)
      end
    end

    def build_payload
      {
        games: game_summaries
      }
    end

    def game_summary(game_key)
      Games::LeaderboardResponseBuilder.new(
        game_key: game_key,
        user: user,
        limit: limit
      ).call
    end
  end
end

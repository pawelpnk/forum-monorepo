module Games
  class SummaryResponseBuilder
    DEFAULT_LIMIT = 5

    def initialize(user:)
      @user = user
    end

    def call
      build_game_summaries
      build_payload
    end

    private

    attr_reader :user, :game_summaries

    def build_game_summaries
      @game_summaries = GameScore::GAME_KEYS.map do |game_key|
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
        limit: DEFAULT_LIMIT
      ).call
    end
  end
end

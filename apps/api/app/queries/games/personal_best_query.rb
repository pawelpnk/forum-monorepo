module Games
  class PersonalBestQuery
    def initialize(user:, game_key:)
      @user = user
      @game_key = game_key.to_s
    end

    def call
      return nil unless user

      validate_game_key
      find_personal_best
      return nil unless personal_best

      find_rank
      build_payload
    end

    private

    attr_reader :user, :game_key, :personal_best, :rank

    def validate_game_key
      return if GameScore.valid_game_key?(game_key)

      raise ActiveRecord::RecordNotFound.new('Game not found', 'Game')
    end

    def find_personal_best
      @personal_best = user.game_scores
                           .where(game_key: game_key)
                           .order(score: :desc, created_at: :asc, id: :asc)
                           .first
    end

    def find_rank
      leaderboard = Games::LeaderboardQuery.new(game_key: game_key, limit: nil).call
      @rank = leaderboard.index { |score| score.user_id == user.id } + 1
    end

    def build_payload
      {
        score: personal_best.score,
        rank: rank,
        achieved_at: personal_best.created_at
      }
    end
  end
end

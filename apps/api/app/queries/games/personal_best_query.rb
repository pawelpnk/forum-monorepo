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

      count_better_scores
      calculate_rank
      build_payload
    end

    private

    attr_reader :user, :game_key, :personal_best, :better_scores_count, :rank

    def validate_game_key
      return if GameScore.valid_game_key?(game_key)

      raise ActiveRecord::RecordNotFound.new('Game not found', 'Game')
    end

    def find_personal_best
      @personal_best = user
                       .game_scores
                       .where(game_key: game_key)
                       .order(score: :desc, created_at: :asc, id: :asc)
                       .first
    end

    def count_better_scores
      @better_scores_count = GameScore
                             .from(best_scores_relation, :game_scores)
                             .where(better_score_condition, better_score_params)
                             .count
    end

    def calculate_rank
      @rank = better_scores_count + 1
    end

    def best_scores_relation
      GameScore
        .select('DISTINCT ON (user_id) game_scores.*')
        .where(game_key: game_key)
        .order(:user_id, score: :desc, created_at: :asc, id: :asc)
    end

    def better_score_condition
      <<~SQL.squish
        score > :score
        OR (score = :score AND created_at < :created_at)
        OR (score = :score AND created_at = :created_at AND id < :id)
      SQL
    end

    def better_score_params
      {
        score: personal_best.score,
        created_at: personal_best.created_at,
        id: personal_best.id
      }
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

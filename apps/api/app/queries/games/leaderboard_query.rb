module Games
  class LeaderboardQuery
    DEFAULT_LIMIT = 10
    MAX_LIMIT = 50

    def initialize(game_key:, limit: DEFAULT_LIMIT)
      @game_key = game_key.to_s
      @limit = limit
    end

    def call
      validate_game_key
      normalize_limit
      find_best_score_ids
      find_scores

      scores
    end

    private

    attr_reader :game_key, :limit, :normalized_limit, :best_score_ids, :scores

    def validate_game_key
      return if GameScore.valid_game_key?(game_key)

      raise ActiveRecord::RecordNotFound.new('Game not found', 'Game')
    end

    def normalize_limit
      return @normalized_limit = nil if limit.nil?

      value = limit.to_i
      value = DEFAULT_LIMIT unless value.positive?

      @normalized_limit = [ value, MAX_LIMIT ].min
    end

    def find_best_score_ids
      @best_score_ids = GameScore
                        .where(game_key: game_key)
                        .order(:user_id, score: :desc, created_at: :asc, id: :asc)
                        .to_a
                        .group_by(&:user_id)
                        .values
                        .map { |scores| scores.first.id }
    end

    def find_scores
      sorted_scores = GameScore
                      .includes(:user)
                      .where(id: best_score_ids)
                      .to_a
                      .sort_by { |score| [ -score.score, score.created_at, score.id ] }

      @scores = normalized_limit ? sorted_scores.first(normalized_limit) : sorted_scores
    end
  end
end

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
      build_best_scores_relation
      build_scores_relation
      apply_limit
      load_scores

      scores
    end

    private

    attr_reader :game_key, :limit, :normalized_limit, :best_scores_relation, :scores_relation, :scores

    def validate_game_key
      return if GameScore.valid_game_key?(game_key)

      raise ActiveRecord::RecordNotFound.new('Game not found', 'Game')
    end

    def normalize_limit
      return allow_unlimited_results if limit.nil?

      normalize_requested_limit
      cap_normalized_limit
    end

    def allow_unlimited_results
      @normalized_limit = nil
    end

    def normalize_requested_limit
      @normalized_limit = limit.to_i
      @normalized_limit = DEFAULT_LIMIT unless normalized_limit.positive?
    end

    def cap_normalized_limit
      @normalized_limit = [ normalized_limit, MAX_LIMIT ].min
    end

    def build_best_scores_relation
      @best_scores_relation = GameScore
                              .select('DISTINCT ON (user_id) game_scores.*')
                              .where(game_key: game_key)
                              .order(:user_id, score: :desc, created_at: :asc, id: :asc)
    end

    def build_scores_relation
      @scores_relation = GameScore
                         .from(best_scores_relation, :game_scores)
                         .includes(user: { avatar_attachment: :blob })
                         .order(score: :desc, created_at: :asc, id: :asc)
    end

    def apply_limit
      return if normalized_limit.nil?

      @scores_relation = scores_relation.limit(normalized_limit)
    end

    def load_scores
      @scores = scores_relation.to_a
    end
  end
end

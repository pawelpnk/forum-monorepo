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
      find_scores

      scores
    end

    private

    attr_reader :game_key, :limit, :normalized_limit, :scores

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

    def find_scores
      relation = GameScore
                 .from(best_scores_relation, :game_scores)
                 .includes(user: { avatar_attachment: :blob })
                 .order(score: :desc, created_at: :asc, id: :asc)

      @scores = normalized_limit ? relation.limit(normalized_limit).to_a : relation.to_a
    end

    def best_scores_relation
      GameScore
        .select('DISTINCT ON (user_id) game_scores.*')
        .where(game_key: game_key)
        .order(:user_id, score: :desc, created_at: :asc, id: :asc)
    end
  end
end

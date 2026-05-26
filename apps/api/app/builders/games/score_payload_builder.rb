module Games
  class ScorePayloadBuilder
    def initialize(score:)
      @score = score
    end

    def call
      {
        id: score.id,
        game_key: score.game_key,
        score: score.score,
        duration_ms: score.duration_ms,
        metadata: score.metadata,
        created_at: score.created_at
      }
    end

    private

    attr_reader :score
  end
end

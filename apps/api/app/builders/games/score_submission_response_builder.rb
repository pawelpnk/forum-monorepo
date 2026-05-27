module Games
  class ScoreSubmissionResponseBuilder
    def initialize(score:, user:)
      @score = score
      @user = user
    end

    def call
      find_scores
      build_payload
    end

    private

    attr_reader :score, :user, :scores

    def find_scores
      @scores = Games::LeaderboardQuery.new(game_key: score.game_key).call
    end

    def build_payload
      {
        score: score_payload,
        leaderboard: leaderboard_payload,
        personal_best: personal_best
      }
    end

    def score_payload
      Games::ScorePayloadBuilder.new(score: score).call
    end

    def leaderboard_payload
      Games::LeaderboardItemBuilder.new(scores: scores).call
    end

    def personal_best
      Games::PersonalBestQuery.new(user: user, game_key: score.game_key).call
    end
  end
end

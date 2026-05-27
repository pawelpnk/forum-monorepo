module Games
  class LeaderboardItemBuilder
    def initialize(scores:)
      @scores = scores
    end

    def call
      scores.each.with_index(1).map do |score, rank|
        build_item(score, rank)
      end
    end

    private

    attr_reader :scores

    def build_item(score, rank)
      {
        rank: rank,
        score: score.score,
        duration_ms: score.duration_ms,
        achieved_at: score.created_at,
        user: user_payload(score.user)
      }
    end

    def user_payload(user)
      {
        id: user.id,
        username: user.username,
        role: user.role,
        avatar_url: Media::AvatarUrlBuilder.new(user: user).call,
        online: user.online?
      }
    end
  end
end

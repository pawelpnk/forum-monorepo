module Users
  class RecentPostsQuery
    def initialize(user:, limit:)
      @user = user
      @limit = limit
    end

    def call
      user
        .posts
        .includes(:reactions, topic: :category)
        .order(created_at: :desc, id: :desc)
        .limit(limit)
    end

    private

    attr_reader :user, :limit
  end
end

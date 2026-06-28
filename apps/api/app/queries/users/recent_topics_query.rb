module Users
  class RecentTopicsQuery
    def initialize(user:, limit:)
      @user = user
      @limit = limit
    end

    def call
      user
        .topics
        .includes(:category)
        .order(created_at: :desc, id: :desc)
        .limit(limit)
    end

    private

    attr_reader :user, :limit
  end
end

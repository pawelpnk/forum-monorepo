module Users
  class RecentTopicsQuery
    def initialize(user:, limit:)
      @user = user
      @limit = limit
    end

    def call
      user.topics
        .includes(:category)
        .order(created_at: :desc)
        .limit(limit)
        .map do |topic|
          {
            id: topic.id,
            title: topic.title,
            category_id: topic.category_id,
            category_name: topic.category.name,
            created_at: topic.created_at
          }
        end
    end

    private

    attr_reader :user, :limit
  end
end

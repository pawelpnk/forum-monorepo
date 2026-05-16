module UserFollows
  class ListQuery
    def initialize(user:)
      @user = user
    end

    def call
      user.following_relationships
          .includes(:followed)
          .order(created_at: :desc)
    end

    private

    attr_reader :user
  end
end

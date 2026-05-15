module UserFollows
  class ItemBuilder
    def initialize(user_follow:)
      @user_follow = user_follow
    end

    def call
      {
        id: followed.id,
        username: followed.username,
        role: followed.role,
        url: "/users/#{followed.username}",
        followed_at: user_follow.created_at
      }
    end

    private

    attr_reader :user_follow

    def followed
      user_follow.followed
    end
  end
end

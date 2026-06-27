module UserFollows
  class IndexResponseBuilder
    def initialize(user:)
      @user = user
    end

    def call
      load_follows
      build_users

      { users: users }
    end

    private

    attr_reader :user, :follows, :users

    def load_follows
      @follows = UserFollows::ListQuery.new(user: user).call
    end

    def build_users
      @users = follows.map { |follow| UserFollows::ItemBuilder.new(user_follow: follow).call }
    end
  end
end

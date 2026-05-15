module UserFollows
  class DestroyService
    def initialize(user:, followed_id:)
      @user = user
      @followed_id = followed_id
    end

    def call
      user.following_relationships.find_by(followed: followed)&.destroy!
    end

    private

    attr_reader :user, :followed_id

    def followed
      @followed ||= User.find(followed_id)
    end
  end
end

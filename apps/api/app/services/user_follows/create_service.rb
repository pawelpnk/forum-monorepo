module UserFollows
  class CreateService
    Result = Struct.new(:user_follow, :status, keyword_init: true)

    def initialize(user:, followed_id:)
      @user = user
      @followed_id = followed_id
    end

    def call
      raise ForbiddenError, 'You cannot follow yourself' if followed == user

      user_follow = user.following_relationships.find_or_initialize_by(followed: followed)
      status = user_follow.new_record? ? :created : :ok

      raise ForbiddenError, 'User follow limit reached' if user_follow.new_record? && UserFollow.limit_reached?(user)

      user_follow.save!

      Result.new(user_follow: user_follow, status: status)
    end

    private

    attr_reader :user, :followed_id

    def followed
      @followed ||= User.find(followed_id)
    end
  end
end

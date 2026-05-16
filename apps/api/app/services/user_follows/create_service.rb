module UserFollows
  class CreateService
    Result = Struct.new(:user_follow, :status, keyword_init: true)

    def initialize(user:, followed_id:)
      @user = user
      @followed_id = followed_id
    end

    def call
      raise_forbidden_error!('You cannot follow yourself') if the_same_user?

      find_user_follow
      set_status
      raise_forbidden_error!('User follow limit reached') if new_record_and_limit_reached?

      user_follow_save!

      Result.new(user_follow: user_follow, status: status)
    end

    private

    attr_reader :user, :followed_id, :user_follow, :status

    def raise_forbidden_error!(message)
      raise ForbiddenError, message
    end

    def the_same_user?
      followed == user
    end

    def followed
      @followed ||= User.find(followed_id)
    end

    def find_user_follow
      @user_follow = user.following_relationships.find_or_initialize_by(followed: followed)
    end

    def set_status
      @status = user_follow.new_record? ? :created : :ok
    end

    def new_record_and_limit_reached?
      user_follow.new_record? && UserFollow.limit_reached?(user)
    end

    def user_follow_save!
      user_follow.save!
    end
  end
end

module UserFollows
  class CreateValidator
    def initialize(user:, user_follow:)
      @user = user
      @user_follow = user_follow
    end

    def call
      return unless user_follow.new_record?
      return unless UserFollow.limit_reached?(user)

      raise ForbiddenError, 'User follow limit reached'
    end

    private

    attr_reader :user, :user_follow
  end
end

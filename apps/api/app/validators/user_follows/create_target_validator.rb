module UserFollows
  class CreateTargetValidator
    def initialize(user:, followed:)
      @user = user
      @followed = followed
    end

    def call
      return unless followed.id == user.id

      raise ForbiddenError, 'You cannot follow yourself'
    end

    private

    attr_reader :user, :followed
  end
end

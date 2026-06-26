module Auth
  class CreateRegistrationService
    def initialize(user_params:)
      @user_params = user_params
    end

    def call
      create_user
      touch_last_seen

      user
    end

    private

    attr_reader :user_params, :user

    def create_user
      @user = User.create!(user_params)
    end

    def touch_last_seen
      UserActivity::TouchLastSeenService.new(user: user).call
    end
  end
end

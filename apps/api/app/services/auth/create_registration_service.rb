module Auth
  class CreateRegistrationService
    def initialize(user_params:)
      @user_params = user_params
    end

    def call
      validate_registration
      create_user
      touch_last_seen

      user
    end

    private

    attr_reader :user_params, :user

    def create_user
      @user = User.create!(user_attributes)
    end

    def user_attributes
      user_params.except(:terms_accepted, 'terms_accepted')
                 .merge(terms_accepted_at: Time.current)
    end

    def validate_registration
      Auth::CreateRegistrationValidator.new(user_params: user_params).call
    end

    def touch_last_seen
      UserActivity::TouchLastSeenService.new(user: user).call
    end
  end
end

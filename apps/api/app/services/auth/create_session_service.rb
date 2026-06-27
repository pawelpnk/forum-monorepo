module Auth
  class CreateSessionService
    INVALID_CREDENTIALS = :invalid_credentials
    TWO_FACTOR_REQUIRED = :two_factor_required
    AUTHENTICATED = :authenticated

    def initialize(email:, password:, refresh_token:)
      @email = email
      @password = password
      @refresh_token = refresh_token
    end

    def call
      find_user
      return invalid_credentials_response unless authenticated?

      enforce_login_allowed
      return two_factor_required_response if user.email_two_factor_enabled?

      touch_last_seen
      authenticated_response
    end

    private

    attr_reader :email, :password, :refresh_token, :user

    def find_user
      @user = User.find_by(email: normalized_email)
    end

    def normalized_email
      email.to_s.strip.downcase
    end

    def authenticated?
      user&.authenticate(password)
    end

    def invalid_credentials_response
      { status: INVALID_CREDENTIALS }
    end

    def enforce_login_allowed
      UserRestrictions::LoginGuardService.new(user: user).call
    end

    def two_factor_required_response
      revoke_existing_refresh_session

      {
        status: TWO_FACTOR_REQUIRED,
        payload: {
          two_factor_required: true,
          challenge_token: challenge_response[:challenge_token],
          expires_at: challenge_response[:challenge].expires_at
        }
      }
    end

    def revoke_existing_refresh_session
      return if refresh_token.blank?

      user_session = Auth::SessionManagerFinderService.new(refresh_token).call
      Auth::SessionManagerRevokerService.new(user_session).call if user_session.present?
    end

    def challenge_response
      @challenge_response ||= EmailTwoFactor::CreateChallengeService.new(
        user: user,
        kind: EmailTwoFactor::CreateChallengeService::LOGIN_KIND
      ).call
    end

    def touch_last_seen
      UserActivity::TouchLastSeenService.new(user: user).call
    end

    def authenticated_response
      { status: AUTHENTICATED, user: user }
    end
  end
end

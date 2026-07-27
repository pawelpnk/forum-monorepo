module Auth
  class CreateTokenRefreshService
    def initialize(refresh_token:)
      @refresh_token = refresh_token
    end

    def call
      return failure_response if refresh_token.blank?
      return failure_response if current_session.blank?

      enforce_login_allowed
      rotate_session
      create_access_token

      success_response
    end

    private

    attr_reader :refresh_token, :rotated_session_data, :access_token_creator, :access_token

    def failure_response
      { success: false }
    end

    def current_session
      @current_session ||= Auth::SessionManagerFinderService.new(refresh_token).call
    end

    def enforce_login_allowed
      UserRestrictions::LoginGuardService.new(user: current_session.user).call
    end

    def rotate_session
      @rotated_session_data = Auth::SessionManagerRotaterService.new(current_session).call
    end

    def create_access_token
      @access_token_creator = Auth::AccessTokenCreatorService.new(user: current_session.user)
      @access_token = access_token_creator.call
    end

    def success_response
      {
        success: true,
        refresh_token: rotated_session_data[:refresh_token],
        access_token: access_token,
        expires_at: access_token_creator.expires_at,
        user: current_session.user
      }
    end
  end
end

module Auth
  class SessionResponseService
    def initialize(user:)
      @user = user
    end

    def call
      create_session
      create_access_token
      build_response
    end

    private

    attr_reader :user, :session_data, :access_token, :access_token_expires_at

    def create_session
      @session_data = Auth::SessionManagerCreatorService.new(user: user).call
    end

    def create_access_token
      access_token_creator = Auth::AccessTokenCreatorService.new(user: user)

      @access_token = access_token_creator.call
      @access_token_expires_at = access_token_creator.expires_at
    end

    def build_response
      {
        refresh_token: session_data[:refresh_token],
        access_token: access_token,
        access_token_expires_at: access_token_expires_at,
        user: user
      }
    end
  end
end

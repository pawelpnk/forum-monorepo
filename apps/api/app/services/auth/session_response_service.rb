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

    attr_reader :user, :session_data, :access_token

    def create_session
      @session_data = Auth::SessionManagerCreatorService.new(user: user).call
    end

    def create_access_token
      @access_token = Auth::AccessTokenCreatorService.new(user: user).call
    end

    def build_response
      {
        refresh_token: session_data[:refresh_token],
        access_token: access_token,
        user: user
      }
    end
  end
end

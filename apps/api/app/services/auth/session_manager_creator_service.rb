module Auth
  class SessionManagerCreatorService
    REFRESH_TOKEN_TTL = 30.days

    def initialize(user:)
      @user = user
    end

    def call
      generate_refresh_token
      create_digest
      create_user_session
      create_response
    end

    private

    attr_reader :user, :refresh_token, :digest, :user_session

    def generate_refresh_token
      @refresh_token = SecureRandom.urlsafe_base64(64)
    end

    def create_digest
      @digest = Digest::SHA256.hexdigest(refresh_token)
    end

    def create_user_session
      @user_session = user.user_sessions.create!(
        refresh_token_digest: digest,
        expires_at: REFRESH_TOKEN_TTL.from_now,
        last_used_at: Time.current
      )
    end

    def create_response
      { user_session: user_session, refresh_token: refresh_token }
    end
  end
end

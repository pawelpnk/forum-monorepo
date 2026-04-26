module Auth
  class SessionManagerFinderService
    REFRESH_TOKEN_TTL = 30.days

    def initialize(refresh_token)
      @refresh_token = refresh_token
    end

    def call
      create_digest
      find_user_session
      return nil if user_session.blank?

      update_user_session
      user_session
    end

    private

    attr_reader :user, :refresh_token, :digest, :user_session

    def create_digest
      @digest = Digest::SHA256.hexdigest(refresh_token)
    end

    def find_user_session
      @user_session = UserSession.active.find_by(refresh_token_digest: digest)
    end

    def update_user_session
      user_session.update!(last_used_at: Time.current)
    end
  end
end

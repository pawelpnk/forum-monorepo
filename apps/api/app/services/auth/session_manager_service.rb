require "digest"
require "securerandom"

module Auth
  class SessionManagerService
    REFRESH_TOKEN_TTL = 30.days

    def self.create!(user:)
      refresh_token = generate_refresh_token

      user_session = user.user_sessions.create!(
        refresh_token_digest: digest(refresh_token),
        expires_at: REFRESH_TOKEN_TTL.from_now,
        last_used_at: Time.current
      )

      {
        user_session: user_session,
        refresh_token: refresh_token
      }
    end

    def self.find_active_by_refresh_token(refresh_token)
      user_session = UserSession.active.find_by(
        refresh_token_digest: digest(refresh_token)
      )

      return nil unless user_session

      user_session.update!(last_used_at: Time.current)
      user_session
    end

    def self.revoke!(user_session:)
      user_session.update!(revoked_at: Time.current)
    end

    def self.rotate!(user_session:)
      revoke!(user_session: user_session)
      create!(user: user_session.user)
    end

    def self.digest(token)
      Digest::SHA256.hexdigest(token)
    end

    def self.generate_refresh_token
      SecureRandom.urlsafe_base64(64)
    end

    private_class_method :generate_refresh_token
  end
end

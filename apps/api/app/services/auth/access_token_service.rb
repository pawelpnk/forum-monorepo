module Auth
  class AccessTokenService
    ALGORITHM = "HS256"
    ACCESS_TOKEN_TTL = 15.minutes

    def self.issue(user:)
      payload = {
        sub: user.id,
        exp: ACCESS_TOKEN_TTL.from_now.to_i,
        iat: Time.current.to_i,
        jti: SecureRandom.uuid
      }

      JWT.encode(payload, secret, ALGORITHM)
    end

    def self.decode(token)
      decoded_token = JWT.decode(token, secret, true, { algorithm: ALGORITHM })
      decoded_token.first.deep_symbolize_keys
    rescue JWT::DecodeError, JWT::ExpiredSignature
      nil
    end

    def self.user_id_from(token)
      payload = decode(token)
      payload&.dig(:sub)
    end

    def self.secret
      Rails.application.secret_key_base
    end

    private_class_method :secret
  end
end

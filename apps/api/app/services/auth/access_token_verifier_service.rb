module Auth
  class AccessTokenVerifierService
    ALGORITHM = 'HS256'
    SECRET_KEY = Rails.configuration.secret_key_base

    def initialize(access_token)
      @access_token = access_token
    end

    def call
      jwt_decode
      get_user_id
    end

    private

    attr_reader :access_token, :payload, :user_id

    def jwt_decode
      @payload = JWT.decode(access_token, SECRET_KEY, true, { algorithm: ALGORITHM })
    rescue JWT::DecodeError, JWT::ExpiredSignature
      nil
    end

    def get_user_id
      payload&.first&.deep_symbolize_keys&.dig(:sub)
    end
  end
end

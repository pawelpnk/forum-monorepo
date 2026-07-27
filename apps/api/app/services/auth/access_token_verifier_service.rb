module Auth
  class AccessTokenVerifierService
    ALGORITHM = 'HS256'
    SECRET_KEY = Rails.configuration.secret_key_base

    def initialize(access_token)
      @access_token = access_token
    end

    def call
      decode_token
      user_id_from_payload
    end

    private

    attr_reader :access_token, :payload

    def decode_token
      @payload = JWT.decode(access_token, SECRET_KEY, true, { algorithm: ALGORITHM })
    rescue JWT::DecodeError, JWT::ExpiredSignature
      nil
    end

    def user_id_from_payload
      payload&.first&.deep_symbolize_keys&.dig(:sub)
    end
  end
end

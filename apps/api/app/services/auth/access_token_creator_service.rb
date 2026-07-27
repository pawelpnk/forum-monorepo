module Auth
  class AccessTokenCreatorService
    ALGORITHM = 'HS256'
    SECRET_KEY = Rails.configuration.secret_key_base
    attr_reader :expires_at

    def initialize(user:)
      @user = user
    end

    def call
      build_payload
      set_expires_at
      encode_token
    end

    private

    attr_reader :user, :token_payload

    def build_payload
      @token_payload = Auth::AccessTokenCreatorBuilder.new(user: user).call
    end

    def set_expires_at
      @expires_at = Time.zone.at(token_payload[:exp])
    end

    def encode_token
      JWT.encode(token_payload, SECRET_KEY, ALGORITHM)
    end
  end
end

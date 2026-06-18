module Auth
  class AccessTokenCreatorService
    ALGORITHM = 'HS256'
    SECRET_KEY = Rails.configuration.secret_key_base
    attr_reader :expires_at

    def initialize(user:)
      @user = user
    end

    def call
      token_payload = payload
      @expires_at = Time.zone.at(token_payload[:exp])

      JWT.encode(token_payload, SECRET_KEY, ALGORITHM)
    end

    private

    attr_reader :user

    def payload
      Auth::AccessTokenCreatorBuilder.new(user: user).call
    end
  end
end

module Auth
  class AccessTokenCreatorService
    ALGORITHM = 'HS256'
    SECRET_KEY = Rails.configuration.secret_key_base

    def initialize(user:)
      @user = user
    end

    def call
      JWT.encode(payload, SECRET_KEY, ALGORITHM)
    end

    private

    attr_reader :user

    def payload
      Auth::AccessTokenCreatorBuilder.new(user: user).call
    end
  end
end

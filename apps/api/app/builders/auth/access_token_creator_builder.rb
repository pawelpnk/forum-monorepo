module Auth
  class AccessTokenCreatorBuilder
    ACCESS_TOKEN_TTL = 15.minutes

    def initialize(user:)
      @user = user
    end

    def call
      {
        sub: sub,
        exp: exp,
        iat: iat,
        jti: jti
      }
    end

    private

    attr_reader :user

    def sub
      user.id
    end

    def exp
      ACCESS_TOKEN_TTL.from_now.to_i
    end

    def iat
      Time.current.to_i
    end

    def jti
      SecureRandom.uuid
    end
  end
end

module EmailTwoFactor
  class DisableService
    def initialize(user:, password:)
      @user = user
      @password = password
    end

    def call
      validate_password
      disable_two_factor

      user
    end

    private

    attr_reader :user, :password

    def validate_password
      return if user.authenticate(password)

      raise UnauthorizedError.new('Invalid password', code: 'invalid_password')
    end

    def disable_two_factor
      user.update!(email_two_factor_enabled: false)
      user.reload
    end
  end
end

module EmailTwoFactor
  class CreateChallengeValidator
    def initialize(user:, kind:)
      @user = user
      @kind = kind
    end

    def call
      validate_kind
      validate_user_state
    end

    private

    attr_reader :user, :kind

    def validate_kind
      return if EmailTwoFactor::CreateChallengeService::SUBJECTS.key?(kind)

      raise ValidationError.new(
        'Email 2FA challenge is invalid',
        details: { kind: [ 'is not supported' ] }
      )
    end

    def validate_user_state
      return validate_enable_challenge if kind == EmailTwoFactor::CreateChallengeService::ENABLE_KIND

      validate_login_challenge
    end

    def validate_enable_challenge
      return unless user.email_two_factor_enabled?

      raise ValidationError.new(
        'Email 2FA is already enabled',
        details: { email_two_factor_enabled: [ 'is already enabled' ] }
      )
    end

    def validate_login_challenge
      return if user.email_two_factor_enabled?

      raise EmailTwoFactor::InvalidChallengeError.new
    end
  end
end

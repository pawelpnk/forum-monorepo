module EmailTwoFactor
  class ConfirmEnableValidator
    def initialize(user:, challenge:)
      @user = user
      @challenge = challenge
    end

    def call
      validate_challenge_owner
      validate_two_factor_disabled
    end

    private

    attr_reader :user, :challenge

    def validate_challenge_owner
      return if challenge.user_id == user.id

      raise EmailTwoFactor::InvalidChallengeError.new
    end

    def validate_two_factor_disabled
      return unless user.email_two_factor_enabled?

      raise ValidationError.new(
        'Email 2FA is already enabled',
        details: { email_two_factor_enabled: [ 'is already enabled' ] }
      )
    end
  end
end

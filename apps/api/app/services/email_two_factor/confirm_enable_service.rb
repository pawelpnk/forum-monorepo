module EmailTwoFactor
  class ConfirmEnableService
    def initialize(user:, challenge_token:, code:)
      @user = user
      @challenge_token = challenge_token
      @code = code
    end

    def call
      find_challenge
      validate_challenge_owner
      validate_two_factor_disabled
      verify_code
      complete_challenge
      enable_two_factor

      user
    end

    private

    attr_reader :user, :challenge_token, :code, :challenge

    def find_challenge
      @challenge = EmailTwoFactor::ChallengeFinder.new(challenge_token: challenge_token).call
    end

    def validate_challenge_owner
      return if challenge.user_id == user.id

      raise UnauthorizedError.new(
        'Invalid or expired verification challenge',
        code: 'two_factor_challenge_invalid'
      )
    end

    def validate_two_factor_disabled
      return unless user.email_two_factor_enabled?

      raise ValidationError.new(
        'Email 2FA is already enabled',
        details: { email_two_factor_enabled: [ 'is already enabled' ] }
      )
    end

    def verify_code
      EmailTwoFactor::VerifyCodeService.new(challenge: challenge, code: code).call
    end

    def complete_challenge
      challenge.complete!
    end

    def enable_two_factor
      user.update!(email_two_factor_enabled: true)
      user.reload
    end
  end
end

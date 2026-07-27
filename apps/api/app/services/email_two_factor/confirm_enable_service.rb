module EmailTwoFactor
  class ConfirmEnableService
    def initialize(user:, challenge_token:, code:)
      @user = user
      @challenge_token = challenge_token
      @code = code
    end

    def call
      find_challenge
      validate_confirmation
      verify_code
      complete_challenge
      enable_two_factor

      user
    end

    private

    attr_reader :user, :challenge_token, :code, :challenge

    def find_challenge
      @challenge = EmailTwoFactor::ChallengeFinderService.new(challenge_token: challenge_token).call
    end

    def validate_confirmation
      EmailTwoFactor::ConfirmEnableValidator.new(
        user: user,
        challenge: challenge
      ).call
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

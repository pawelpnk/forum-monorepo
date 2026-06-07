module EmailTwoFactor
  class VerifyLoginChallengeService
    def initialize(challenge_token:, code:)
      @challenge_token = challenge_token
      @code = code
    end

    def call
      find_challenge
      validate_user_requires_two_factor
      verify_code
      complete_challenge

      challenge.user
    end

    private

    attr_reader :challenge_token, :code, :challenge

    def find_challenge
      @challenge = EmailTwoFactor::ChallengeFinder.new(challenge_token: challenge_token).call
    end

    def validate_user_requires_two_factor
      return if challenge.user.email_two_factor_enabled?

      raise UnauthorizedError.new(
        'Invalid or expired verification challenge',
        code: 'two_factor_challenge_invalid'
      )
    end

    def verify_code
      EmailTwoFactor::VerifyCodeService.new(challenge: challenge, code: code).call
    end

    def complete_challenge
      challenge.complete!
    end
  end
end

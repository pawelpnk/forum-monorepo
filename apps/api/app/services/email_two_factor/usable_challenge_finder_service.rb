module EmailTwoFactor
  class UsableChallengeFinderService
    def initialize(challenge_token:)
      @challenge_token = challenge_token
    end

    def call
      challenge = EmailTwoFactor::ChallengeFinder.new(challenge_token: challenge_token).call
      return challenge if challenge.usable?

      raise invalid_challenge_error
    end

    private

    attr_reader :challenge_token

    def invalid_challenge_error
      UnauthorizedError.new(
        'Invalid or expired verification challenge',
        code: 'two_factor_challenge_invalid'
      )
    end
  end
end

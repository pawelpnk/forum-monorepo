module EmailTwoFactor
  class UsableChallengeFinderService
    def initialize(challenge_token:)
      @challenge_token = challenge_token
    end

    def call
      find_challenge
      validate_challenge_usable

      challenge
    end

    private

    attr_reader :challenge_token, :challenge

    def find_challenge
      @challenge = EmailTwoFactor::ChallengeFinderService.new(
        challenge_token: challenge_token
      ).call
    end

    def validate_challenge_usable
      return if challenge.usable?

      raise EmailTwoFactor::InvalidChallengeError.new
    end
  end
end

module EmailTwoFactor
  class UsableChallengeFinderService
    def initialize(challenge_token:)
      @challenge_token = challenge_token
    end

    def call
      challenge = EmailTwoFactor::ChallengeFinderService.new(challenge_token: challenge_token).call
      return challenge if challenge.usable?

      raise EmailTwoFactor::InvalidChallengeError.new
    end

    private

    attr_reader :challenge_token
  end
end

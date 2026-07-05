module EmailTwoFactor
  class ChallengeTokenValidator
    def initialize(challenge_token:)
      @challenge_token = challenge_token
    end

    def call
      return if challenge_token.to_s.present?

      raise EmailTwoFactor::InvalidChallengeError.new
    end

    private

    attr_reader :challenge_token
  end
end

module EmailTwoFactor
  class ChallengeFinderService
    def initialize(challenge_token:)
      @challenge_token = challenge_token
    end

    def call
      validate_challenge_token
      find_challenge
    end

    private

    attr_reader :challenge_token

    def validate_challenge_token
      EmailTwoFactor::ChallengeTokenValidator.new(
        challenge_token: challenge_token
      ).call
    end

    def find_challenge
      EmailTwoFactorChallenge.find_by!(
        challenge_token_digest: EmailTwoFactorChallenge.digest_token(challenge_token)
      )
    rescue ActiveRecord::RecordNotFound
      raise EmailTwoFactor::InvalidChallengeError.new
    end
  end
end

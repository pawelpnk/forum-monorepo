module EmailTwoFactor
  class ChallengeFinder
    def initialize(challenge_token:)
      @challenge_token = challenge_token
    end

    def call
      validate_token
      find_challenge
    end

    private

    attr_reader :challenge_token

    def validate_token
      return if challenge_token.to_s.present?

      raise invalid_challenge_error
    end

    def find_challenge
      EmailTwoFactorChallenge.find_by!(
        challenge_token_digest: EmailTwoFactorChallenge.digest_token(challenge_token)
      )
    rescue ActiveRecord::RecordNotFound
      raise invalid_challenge_error
    end

    def invalid_challenge_error
      UnauthorizedError.new(
        'Invalid or expired verification challenge',
        code: 'two_factor_challenge_invalid'
      )
    end
  end
end

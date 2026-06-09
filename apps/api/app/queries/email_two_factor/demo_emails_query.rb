module EmailTwoFactor
  class DemoEmailsQuery
    DEFAULT_LIMIT = 10
    MAX_LIMIT = 10

    def initialize(challenge_token:, limit: DEFAULT_LIMIT)
      @challenge_token = challenge_token
      @limit = limit
    end

    def call
      find_challenge
      validate_challenge
      build_scope
      apply_limit
    end

    private

    attr_reader :challenge_token, :limit, :challenge

    def find_challenge
      @challenge = EmailTwoFactor::ChallengeFinder.new(challenge_token: challenge_token).call
    end

    def validate_challenge
      return if challenge.usable?

      raise invalid_challenge_error
    end

    def build_scope
      @scope = DemoEmail.latest
                        .where(recipient_email: challenge.user.email)
                        .where("metadata ->> 'email_two_factor_challenge_id' = ?", challenge.id.to_s)
    end

    def apply_limit
      @scope.limit(normalized_limit)
    end

    def normalized_limit
      requested_limit = limit.to_i
      requested_limit = DEFAULT_LIMIT if requested_limit <= 0

      [ requested_limit, MAX_LIMIT ].min
    end

    def invalid_challenge_error
      UnauthorizedError.new(
        'Invalid or expired verification challenge',
        code: 'two_factor_challenge_invalid'
      )
    end
  end
end

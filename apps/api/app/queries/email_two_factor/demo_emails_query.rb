module EmailTwoFactor
  class DemoEmailsQuery
    DEFAULT_LIMIT = 10
    MAX_LIMIT = 10

    def initialize(challenge:, limit: DEFAULT_LIMIT)
      @challenge = challenge
      @limit = limit
    end

    def call
      DemoEmail.latest
               .where(recipient_email: challenge.user.email)
               .where("metadata ->> 'email_two_factor_challenge_id' = ?", challenge.id.to_s)
               .limit(normalized_limit)
    end

    private

    attr_reader :challenge, :limit

    def normalized_limit
      requested_limit = limit.to_i
      requested_limit = DEFAULT_LIMIT if requested_limit <= 0

      [ requested_limit, MAX_LIMIT ].min
    end
  end
end

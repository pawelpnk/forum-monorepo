module EmailTwoFactor
  class VerifyCodeService
    CODE_PATTERN = /\A\d{6}\z/

    def initialize(challenge:, code:)
      @challenge = challenge
      @code = code.to_s.strip
    end

    def call
      validate_challenge_usable
      validate_code_format
      verify_code

      challenge
    end

    private

    attr_reader :challenge, :code

    def validate_code_format
      return if CODE_PATTERN.match?(code)

      record_failed_attempt
      raise invalid_code_error
    end

    def validate_challenge_usable
      return if challenge.usable?

      raise invalid_challenge_error
    end

    def verify_code
      return if challenge.code_matches?(code)

      record_failed_attempt
      raise invalid_code_error
    end

    def record_failed_attempt
      return if challenge.completed? || challenge.expired? || challenge.attempts_exhausted?

      challenge.record_failed_attempt!
    end

    def invalid_code_error
      UnauthorizedError.new('Invalid verification code', code: 'two_factor_code_invalid')
    end

    def invalid_challenge_error
      UnauthorizedError.new(
        'Invalid or expired verification challenge',
        code: 'two_factor_challenge_invalid'
      )
    end
  end
end

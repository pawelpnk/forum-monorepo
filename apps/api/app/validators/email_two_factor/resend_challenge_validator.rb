module EmailTwoFactor
  class ResendChallengeValidator
    def initialize(challenge:)
      @challenge = challenge
    end

    def call
      validate_challenge_usable
      validate_cooldown
    end

    private

    attr_reader :challenge

    def validate_challenge_usable
      return if challenge.usable?

      raise EmailTwoFactor::InvalidChallengeError.new
    end

    def validate_cooldown
      return if challenge.resend_available?

      raise ValidationError.new(
        'Please wait before requesting another code',
        details: { challenge: [ 'is still in resend cooldown' ] }
      )
    end
  end
end

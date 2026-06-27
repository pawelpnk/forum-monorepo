module EmailTwoFactor
  class ResendChallengeService
    def initialize(challenge_token:)
      @challenge_token = challenge_token
    end

    def call
      find_challenge
      validate_challenge_usable
      validate_cooldown
      generate_code
      update_challenge
      deliver_code_email

      response_payload
    end

    private

    attr_reader :challenge_token, :challenge, :code

    def find_challenge
      @challenge = EmailTwoFactor::ChallengeFinder.new(challenge_token: challenge_token).call
    end

    def validate_challenge_usable
      return if challenge.usable?

      raise UnauthorizedError.new(
        'Invalid or expired verification challenge',
        code: 'two_factor_challenge_invalid'
      )
    end

    def validate_cooldown
      return if challenge.resend_available?

      raise ValidationError.new(
        'Please wait before requesting another code',
        details: { challenge: [ 'is still in resend cooldown' ] }
      )
    end

    def generate_code
      @code = format('%06d', SecureRandom.random_number(1_000_000))
    end

    def update_challenge
      challenge.update!(
        code_digest: BCrypt::Password.create(code),
        attempts_count: 0,
        expires_at: EmailTwoFactorChallenge::CHALLENGE_TTL.from_now
      )
    end

    def deliver_code_email
      MailDelivery::DeliverEmailService.new(
        recipient_email: challenge.user.email,
        subject: subject,
        body_text: email_body,
        kind: kind,
        metadata: email_metadata
      ).call
    end

    def email_body
      [
        "Code: #{code}",
        "Expires at: #{challenge.expires_at.iso8601}"
      ].join("\n")
    end

    def email_metadata
      {
        challenge_id: challenge.id,
        expires_at: challenge.expires_at.iso8601
      }
    end

    def kind
      challenge.user.email_two_factor_enabled? ? 'email_two_factor_login' : 'email_two_factor_enable'
    end

    def subject
      challenge.user.email_two_factor_enabled? ? 'Email 2FA Login Code' : 'Email 2FA Verification Code'
    end

    def response_payload
      {
        challenge_token: challenge_token,
        expires_at: challenge.expires_at
      }
    end
  end
end

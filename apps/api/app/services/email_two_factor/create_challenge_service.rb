module EmailTwoFactor
  class CreateChallengeService
    ENABLE_KIND = 'email_two_factor_enable'.freeze
    LOGIN_KIND = 'email_two_factor_login'.freeze

    SUBJECTS = {
      ENABLE_KIND => 'Email 2FA Verification Code',
      LOGIN_KIND => 'Email 2FA Login Code'
    }.freeze

    def initialize(user:, kind:)
      @user = user
      @kind = kind
    end

    def call
      validate_kind
      validate_user_state
      generate_challenge_token
      generate_code
      build_challenge
      save_challenge!
      deliver_code_email
      build_response
    end

    private

    attr_reader :user, :kind, :challenge_token, :code, :challenge

    def validate_kind
      return if SUBJECTS.key?(kind)

      raise ValidationError.new('Email 2FA challenge is invalid', details: { kind: [ 'is not supported' ] })
    end

    def validate_user_state
      return validate_enable_challenge if kind == ENABLE_KIND

      validate_login_challenge
    end

    def validate_enable_challenge
      return unless user.email_two_factor_enabled?

      raise ValidationError.new(
        'Email 2FA is already enabled',
        details: { email_two_factor_enabled: [ 'is already enabled' ] }
      )
    end

    def validate_login_challenge
      return if user.email_two_factor_enabled?

      raise UnauthorizedError.new(
        'Invalid or expired verification challenge',
        code: 'two_factor_challenge_invalid'
      )
    end

    def generate_challenge_token
      @challenge_token = SecureRandom.urlsafe_base64(32)
    end

    def generate_code
      @code = format('%06d', SecureRandom.random_number(1_000_000))
    end

    def build_challenge
      @challenge = user.email_two_factor_challenges.build(
        challenge_token_digest: EmailTwoFactorChallenge.digest_token(challenge_token),
        code_digest: BCrypt::Password.create(code),
        attempts_count: 0,
        expires_at: EmailTwoFactorChallenge::CHALLENGE_TTL.from_now
      )
    end

    def save_challenge!
      challenge.save!
    end

    def deliver_code_email
      MailDelivery::DeliverEmailService.new(
        recipient_email: user.email,
        subject: SUBJECTS.fetch(kind),
        body_text: email_body,
        kind: kind,
        metadata: {
          challenge_id: challenge.id,
          email_two_factor_challenge_id: challenge.id,
          expires_at: challenge.expires_at.iso8601
        }
      ).call
    end

    def email_body
      [
        "Code: #{code}",
        "Expires at: #{challenge.expires_at.iso8601}"
      ].join("\n")
    end

    def build_response
      {
        challenge: challenge,
        challenge_token: challenge_token
      }
    end
  end
end

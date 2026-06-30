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
      validate_challenge_request
      generate_challenge_token
      generate_code
      build_challenge
      save_challenge!
      deliver_code_email
      build_response
    end

    private

    attr_reader :user, :kind, :challenge_token, :code, :challenge

    def validate_challenge_request
      EmailTwoFactor::CreateChallengeValidator.new(
        user: user,
        kind: kind
      ).call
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

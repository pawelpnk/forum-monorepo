class EmailTwoFactorChallenge < ApplicationRecord
  CHALLENGE_TTL = 10.minutes
  RESEND_COOLDOWN = 30.seconds
  MAX_ATTEMPTS = 5

  belongs_to :user

  validates :challenge_token_digest, presence: true, uniqueness: true
  validates :code_digest, presence: true
  validates :attempts_count, numericality: { greater_than_or_equal_to: 0, only_integer: true }
  validates :expires_at, presence: true

  scope :unfinished, -> { where(completed_at: nil) }

  def self.digest_token(token)
    Digest::SHA256.hexdigest(token.to_s)
  end

  def completed?
    completed_at.present?
  end

  def expired?
    expires_at <= Time.current
  end

  def attempts_exhausted?
    attempts_count >= MAX_ATTEMPTS
  end

  def usable?
    !completed? && !expired? && !attempts_exhausted?
  end

  def resend_available?
    usable? && updated_at <= RESEND_COOLDOWN.ago
  end

  def code_matches?(code)
    BCrypt::Password.new(code_digest) == code.to_s
  rescue BCrypt::Errors::InvalidHash
    false
  end

  def record_failed_attempt!
    update_columns(attempts_count: attempts_count + 1)
    reload
  end

  def complete!
    update!(completed_at: Time.current)
  end
end

class DemoEmail < ApplicationRecord
  normalizes :recipient_email, with: ->(email) { email.strip.downcase }

  validates :recipient_email, presence: true
  validates :subject, presence: true
  validates :body_text, presence: true
  validates :kind, presence: true
  validate :metadata_is_object

  scope :latest, -> { order(created_at: :desc, id: :desc) }
  scope :unread, -> { where(read_at: nil) }

  private

  def metadata_is_object
    errors.add(:metadata, 'must be an object') unless metadata.is_a?(Hash)
  end
end

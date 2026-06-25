class FilePackage < ApplicationRecord
  PENDING_STATUS = 'pending'.freeze
  PROCESSING_STATUS = 'processing'.freeze
  READY_STATUS = 'ready'.freeze
  FAILED_STATUS = 'failed'.freeze

  STATUSES = [
    PENDING_STATUS,
    PROCESSING_STATUS,
    READY_STATUS,
    FAILED_STATUS
  ].freeze

  MAX_NAME_LENGTH = 120
  MAX_SOURCE_FILES_BYTE_SIZE = 30.megabytes
  MAX_PACKAGES_PER_USER = 15

  belongs_to :user

  has_many_attached :source_files
  has_one_attached :archive

  enum :status,
       {
         pending: PENDING_STATUS,
         processing: PROCESSING_STATUS,
         ready: READY_STATUS,
         failed: FAILED_STATUS
       },
       validate: true

  before_validation :sanitize_name
  before_validation :ensure_download_token, on: :create

  validates :name, presence: true
  validates :name, length: { maximum: MAX_NAME_LENGTH }
  validates :public_access, inclusion: { in: [ true, false ] }
  validates :download_token, presence: true, uniqueness: true
  validates :source_files_byte_size,
            numericality: {
              greater_than_or_equal_to: 0,
              less_than_or_equal_to: MAX_SOURCE_FILES_BYTE_SIZE,
              only_integer: true
            }

  scope :latest, -> { order(created_at: :desc, id: :desc) }

  def self.sanitize_filename(value, fallback: 'file')
    sanitized = ActiveStorage::Filename.new(value.to_s).sanitized.to_s
    sanitized = sanitized.gsub(/\A[.\s_-]+|[.\s_-]+\z/, '')

    (sanitized.presence || fallback).first(MAX_NAME_LENGTH)
  end

  def archive_filename
    base_name = self.class
                    .sanitize_filename(name, fallback: 'package')
                    .sub(/\.zip\z/i, '')
                    .presence || 'package'

    "#{base_name}.zip"
  end

  def downloadable_by?(user)
    public_access? || user_id == user&.id
  end

  def ready_for_download?
    ready? && archive.attached?
  end

  def record_download!
    now = Time.current

    self.class.where(id: id).update_all(
      [
        'download_count = download_count + 1, last_downloaded_at = ?, updated_at = ?',
        now,
        now
      ]
    )
  end

  private

  def sanitize_name
    self.name = self.class.sanitize_filename(name, fallback: 'package') if name.present?
  end

  def ensure_download_token
    self.download_token ||= generate_unique_download_token
  end

  def generate_unique_download_token
    loop do
      token = SecureRandom.urlsafe_base64(32)
      break token unless self.class.exists?(download_token: token)
    end
  end
end

class ContentReport < ApplicationRecord
  ALLOWED_REPORTABLE_TYPES = %w[Post LoungePost LoungeReply].freeze
  MAX_REASON_LENGTH = 500

  belongs_to :reporter, class_name: 'User'
  belongs_to :reviewed_by, class_name: 'User', optional: true
  belongs_to :reportable, polymorphic: true, optional: true
  has_many :notifications, as: :notifiable, dependent: :destroy

  enum :status, {
    pending: 'pending',
    reviewed: 'reviewed'
  }, validate: true

  validates :reportable_type, inclusion: { in: ALLOWED_REPORTABLE_TYPES }
  validates :reportable_id, presence: true
  validates :reporter_id,
            uniqueness: {
              scope: [ :reportable_type, :reportable_id ],
              message: 'has already reported this content'
            }
  validates :reason, length: { maximum: MAX_REASON_LENGTH }, allow_blank: true
  validate :reporter_cannot_report_own_content

  def self.allowed_reportable_type?(type)
    ALLOWED_REPORTABLE_TYPES.include?(type.to_s)
  end

  def reviewable?
    pending?
  end

  private

  def reporter_cannot_report_own_content
    return unless reporter && reportable.respond_to?(:user_id)
    return if reportable.user_id != reporter.id

    errors.add(:reporter, 'cannot report their own content')
  end
end

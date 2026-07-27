class UserRestriction < ApplicationRecord
  LOGIN_BAN = 'login_ban'.freeze
  POSTING_BAN = 'posting_ban'.freeze
  KINDS = [ LOGIN_BAN, POSTING_BAN ].freeze

  FORUM_AREA = 'forum'.freeze
  LOUNGE_AREA = 'lounge'.freeze
  MESSAGING_AREA = 'messaging'.freeze
  POSTING_AREAS = [ FORUM_AREA, LOUNGE_AREA, MESSAGING_AREA ].freeze

  belongs_to :user
  belongs_to :moderator, class_name: 'User'
  belongs_to :revoked_by, class_name: 'User', optional: true

  scope :active, lambda {
    now = Time.current

    where(revoked_at: nil)
      .where('starts_at <= ?', now)
      .where('expires_at IS NULL OR expires_at > ?', now)
  }
  scope :newest_first, -> { order(created_at: :desc) }

  scope :login_bans, -> { where(kind: LOGIN_BAN) }
  scope :posting_bans, -> { where(kind: POSTING_BAN) }

  validates :kind, presence: true, inclusion: { in: KINDS }
  validates :starts_at, presence: true
  validate :expires_at_after_starts_at
  validate :metadata_contains_only_posting_areas
  validate :posting_ban_blocks_at_least_one_area

  def active?
    now = Time.current

    revoked_at.blank? &&
      starts_at <= now &&
      (expires_at.blank? || expires_at > now)
  end

  def revoked?
    revoked_at.present?
  end

  def permanent?
    expires_at.blank?
  end

  def blocks_forum?
    blocks_posting_area?(FORUM_AREA)
  end

  def blocks_lounge?
    blocks_posting_area?(LOUNGE_AREA)
  end

  def blocks_messaging?
    blocks_posting_area?(MESSAGING_AREA)
  end

  def blocked_areas
    return [] unless kind == POSTING_BAN

    POSTING_AREAS.select { |area| blocks_posting_area?(area) }
  end

  private

  def expires_at_after_starts_at
    return if expires_at.blank? || starts_at.blank?
    return if expires_at > starts_at

    errors.add(:expires_at, 'must be after starts_at')
  end

  def blocks_posting_area?(area)
    kind == POSTING_BAN && ActiveModel::Type::Boolean.new.cast(metadata[area])
  end

  def metadata_contains_only_posting_areas
    return if kind != POSTING_BAN

    invalid_keys = metadata.keys - POSTING_AREAS
    return if invalid_keys.empty?

    errors.add(:metadata, "contains unsupported posting areas: #{invalid_keys.join(', ')}")
  end

  def posting_ban_blocks_at_least_one_area
    return if kind != POSTING_BAN
    return if POSTING_AREAS.any? { |area| ActiveModel::Type::Boolean.new.cast(metadata[area]) }

    errors.add(:metadata, 'must block at least one posting area')
  end
end

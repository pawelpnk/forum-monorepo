class Poll < ApplicationRecord
  ALLOWED_POLLABLE_TYPES = %w[Post LoungePost].freeze
  MIN_OPTIONS = 2
  MAX_OPTIONS = 8
  MAX_QUESTION_LENGTH = 200

  belongs_to :pollable, polymorphic: true
  has_many :poll_options, -> { order(:position) }, dependent: :destroy, inverse_of: :poll
  has_many :poll_votes, dependent: :destroy

  validates :question, presence: true, length: { maximum: MAX_QUESTION_LENGTH }
  validates :pollable_type, inclusion: { in: ALLOWED_POLLABLE_TYPES }
  validates :pollable_id, uniqueness: { scope: :pollable_type }
  validate :post_pollable_is_first_topic_post

  def voted_by?(user)
    return false unless user

    vote_for(user).present?
  end

  def vote_for(user)
    return nil unless user

    if poll_votes.loaded?
      return poll_votes.find { |vote| vote.user_id == user.id }
    end

    poll_votes.find_by(user: user)
  end

  def expired?
    closes_at.present? && closes_at <= Time.current
  end

  def active?
    !expired?
  end

  private

  def post_pollable_is_first_topic_post
    return unless pollable_type == 'Post'
    return unless pollable
    return if first_topic_post?

    errors.add(:pollable, 'must be the first post in the topic')
  end

  def first_topic_post?
    pollable.topic.posts.order(:id).first == pollable
  end
end

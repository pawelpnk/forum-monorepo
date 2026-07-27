class User < ApplicationRecord
  include SearchableRecord

  has_secure_password

  has_one_attached :avatar

  has_many :user_sessions, dependent: :destroy
  has_many :posts, dependent: :destroy
  has_many :lounge_posts, dependent: :destroy
  has_many :lounge_replies, dependent: :destroy
  has_many :topics, dependent: :destroy
  has_many :bookmarks, dependent: :destroy
  has_many :subscriptions, dependent: :destroy
  has_many :following_relationships,
           class_name: 'UserFollow',
           foreign_key: :follower_id,
           dependent: :destroy,
           inverse_of: :follower
  has_many :followed_relationships,
           class_name: 'UserFollow',
           foreign_key: :followed_id,
           dependent: :destroy,
           inverse_of: :followed
  has_many :following, through: :following_relationships, source: :followed
  has_many :followers, through: :followed_relationships, source: :follower
  has_many :given_reactions, class_name: 'Reaction', dependent: :destroy, inverse_of: :user
  has_many :reactions, as: :reactable, dependent: :destroy
  has_many :received_notifications, class_name: 'Notification', foreign_key: :recipient_id, dependent: :destroy, inverse_of: :recipient
  has_many :created_notifications, class_name: 'Notification', foreign_key: :actor_id, dependent: :destroy, inverse_of: :actor
  has_many :conversation_memberships, dependent: :destroy
  has_many :conversations, through: :conversation_memberships
  has_many :created_conversations, class_name: 'Conversation', foreign_key: :created_by_id, dependent: :restrict_with_exception, inverse_of: :created_by
  has_many :messages, dependent: :destroy
  has_many :message_reactions, dependent: :destroy
  has_many :user_restrictions, dependent: :destroy
  has_many :email_two_factor_challenges, dependent: :destroy
  has_many :moderated_user_restrictions,
           class_name: 'UserRestriction',
           foreign_key: :moderator_id,
           dependent: :restrict_with_exception,
           inverse_of: :moderator
  has_many :revoked_user_restrictions,
           class_name: 'UserRestriction',
           foreign_key: :revoked_by_id,
           dependent: :nullify,
           inverse_of: :revoked_by
  has_many :content_reports, foreign_key: :reporter_id, dependent: :destroy, inverse_of: :reporter
  has_many :reviewed_content_reports,
           class_name: 'ContentReport',
           foreign_key: :reviewed_by_id,
           dependent: :nullify,
           inverse_of: :reviewed_by
  has_many :game_scores, dependent: :destroy
  has_many :active_user_restrictions,
           -> { active },
           class_name: 'UserRestriction'

  has_many :user_restrictions_newest_first,
           -> { newest_first },
           class_name: 'UserRestriction'
  has_many :file_packages, dependent: :destroy

  enum :role, {
    member: 'member',
    admin: 'admin'
  }, validate: true

  normalizes :email, with: ->(email) { email.strip.downcase }

  validates :email, presence: true, uniqueness: true
  validates :username, presence: true, uniqueness: true
  validates :password, length: { minimum: 8 }, if: -> { password.present? }

  DAILY_TOPIC_LIMIT = 3
  ONLINE_WINDOW = 5.minutes

  def can_create_topic_today?
    return true if self.admin?

    topics_created_today_count < DAILY_TOPIC_LIMIT
  end

  def online?
    last_seen_at.present? && last_seen_at > ONLINE_WINDOW.ago
  end

  def topics_created_today_count
    topics.created_today.count
  end

  def topics_remaining_today
    return nil if admin?

    [ DAILY_TOPIC_LIMIT - topics_created_today_count, 0 ].max
  end

  def reaction_score
    reactions.like.count - reactions.dislike.count
  end

  def reaction_for(user)
    return nil unless user

    reactions.find_by(user: user)&.kind
  end

  def reactable_by?(user)
    return false unless user

    user != self
  end

  def posts_reaction_score
    posts.includes(:reactions).sum(&:reaction_score)
  end

  def bookmarked?(record)
    bookmarks.exists?(bookmarkable: record)
  end

  def subscribed?(record)
    subscriptions.exists?(subscribable: record)
  end

  def followed_by?(user)
    return false unless user

    followed_relationships.exists?(follower: user)
  end

  def followable_by?(user)
    return false unless user
    return false if user == self
    return true if followed_by?(user)

    !UserFollow.limit_reached?(user)
  end
end

class Post < ApplicationRecord
  include Reportable
  include SearchableRecord

  belongs_to :topic
  belongs_to :user
  has_many_attached :images
  has_many :reactions, as: :reactable, dependent: :destroy
  has_many :notifications, as: :notifiable, dependent: :destroy
  has_many :bookmarks, as: :bookmarkable, dependent: :destroy
  has_many :content_reports, as: :reportable
  has_one :poll, as: :pollable, dependent: :destroy

  validates :body, presence: true, length: { minimum: 1, maximum: 10_000 }

  after_create_commit :enqueue_mention_notifications
  after_create_commit :enqueue_topic_subscription_notifications
  after_create_commit :enqueue_followed_user_notifications

  def editable_by?(user)
    return false unless user
    return true if user.admin?
    return false unless user.id == user_id

    created_at >= 15.minutes.ago
  end

  def reaction_score
    if reactions.loaded?
      return reactions.count(&:like?) - reactions.count(&:dislike?)
    end

    reactions.like.count - reactions.dislike.count
  end

  def reaction_for(user)
    return nil unless user

    if reactions.loaded?
      return reactions.find { |reaction| reaction.user_id == user.id }&.kind
    end

    reactions.find_by(user: user)&.kind
  end

  def reactable_by?(user)
    return false unless user

    user.id != user_id
  end

  def mentioned_users
    Mentions::PostMentionExtractor.new(body: body, author: user).call
  end

  def bookmarked_by?(user)
    return false unless user

    user.bookmarked?(self)
  end

  def bookmarkable_by?(user)
    user.present?
  end

  private

  def enqueue_mention_notifications
    return if mentioned_users.empty?

    Notifications::CreateMentionNotificationsJob.perform_async(self.class.name, id)
  end

  def enqueue_topic_subscription_notifications
    Notifications::CreateSubscriptionNotificationsJob.perform_async(self.class.name, id)
  end

  def enqueue_followed_user_notifications
    Notifications::CreateFollowedUserNotificationsJob.perform_async(self.class.name, id)
  end
end

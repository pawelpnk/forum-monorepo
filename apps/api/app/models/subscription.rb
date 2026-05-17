class Subscription < ApplicationRecord
  ALLOWED_TYPES = {
    'Topic' => Topic,
    'LoungePost' => LoungePost
  }.freeze

  LIMITS = {
    'Topic' => 5,
    'LoungePost' => 15
  }.freeze

  belongs_to :user
  belongs_to :subscribable, polymorphic: true

  validates :subscribable_type, inclusion: { in: ALLOWED_TYPES.keys }
  validates :user_id, uniqueness: { scope: [ :subscribable_type, :subscribable_id ] }

  def self.find_subscribable!(type, id)
    klass = ALLOWED_TYPES[type.to_s]
    raise ActiveRecord::RecordNotFound.new("Unknown subscribable #{type}", type) unless klass

    klass.find(id)
  end

  def self.limit_reached?(user, type)
    user.subscriptions.where(subscribable_type: type).count >= LIMITS.fetch(type)
  end

  def unread_count
    case subscribable
    when Topic
      subscribable.posts.where('created_at > ?', unread_cutoff).count
    when LoungePost
      subscribable.lounge_replies.where('created_at > ?', unread_cutoff).count
    else
      0
    end
  end

  def last_target_url
    Subscriptions::LastTargetUrlBuilder.new(subscription: self).call
  end

  private

  def unread_cutoff
    last_seen_at || created_at || Time.current
  end
end

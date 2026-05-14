class Bookmark < ApplicationRecord
  ALLOWED_TYPES = {
    'Topic' => Topic,
    'Post' => Post,
    'LoungePost' => LoungePost,
    'LoungeReply' => LoungeReply
  }.freeze

  LIMITS = {
    'Topic' => 20,
    'LoungePost' => 30,
    'Post' => 50,
    'LoungeReply' => 50
  }.freeze

  belongs_to :user
  belongs_to :bookmarkable, polymorphic: true

  validates :bookmarkable_type, inclusion: { in: ALLOWED_TYPES.keys }
  validates :user_id, uniqueness: { scope: [ :bookmarkable_type, :bookmarkable_id ] }

  def self.find_bookmarkable!(type, id)
    klass = ALLOWED_TYPES[type.to_s]
    raise ActiveRecord::RecordNotFound.new("Unknown bookmarkable #{type}", type) unless klass

    klass.find(id)
  end

  def self.limit_reached?(user, type)
    user.bookmarks.where(bookmarkable_type: type).count >= LIMITS.fetch(type)
  end
end

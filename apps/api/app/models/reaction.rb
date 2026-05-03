class Reaction < ApplicationRecord
  belongs_to :user
  belongs_to :reactable, polymorphic: true

  enum :kind, {
    like: 'like',
    dislike: 'dislike'
  }, validate: true

  validates :kind, presence: true
  validates :user_id, uniqueness: { scope: [ :reactable_type, :reactable_id ] }
end

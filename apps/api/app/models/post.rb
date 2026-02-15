class Post < ApplicationRecord
  belongs_to :topic

  validates :body, presence: true, length: { minimum: 1, maximum: 10_000 }
end

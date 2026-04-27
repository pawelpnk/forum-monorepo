class User < ApplicationRecord
  has_secure_password

  has_many :user_sessions, dependent: :destroy
  has_many :posts, dependent: :destroy
  has_many :topics, dependent: :destroy

  enum :role, {
    member: 'member',
    admin: 'admin'
  }, validate: true

  normalizes :email, with: ->(email) { email.strip.downcase }

  validates :email, presence: true, uniqueness: true
  validates :username, presence: true, uniqueness: true
  validates :password, length: { minimum: 8 }, if: -> { password.present? }
end

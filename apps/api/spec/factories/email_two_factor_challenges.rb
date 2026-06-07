FactoryBot.define do
  factory :email_two_factor_challenge do
    user
    sequence(:challenge_token_digest) { |n| Digest::SHA256.hexdigest("challenge-token-#{n}") }
    code_digest { BCrypt::Password.create('123456') }
    attempts_count { 0 }
    expires_at { 10.minutes.from_now }
    completed_at { nil }
  end
end

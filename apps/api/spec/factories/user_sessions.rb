FactoryBot.define do
  factory :user_session do
    association :user

    transient do
      refresh_token { SecureRandom.hex(32) }
    end

    refresh_token_digest { Digest::SHA256.hexdigest(refresh_token) }
    expires_at { 30.days.from_now }
    revoked_at { nil }

    trait :revoked do
      revoked_at { Time.current }
    end
  end
end

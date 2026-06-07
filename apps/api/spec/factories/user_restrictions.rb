FactoryBot.define do
  factory :user_restriction do
    user
    association :moderator, factory: [ :user, :admin ]
    kind { UserRestriction::POSTING_BAN }
    reason { 'Please cool down for a bit.' }
    starts_at { 1.minute.ago }
    expires_at { 1.day.from_now }
    metadata do
      {
        UserRestriction::FORUM_AREA => true,
        UserRestriction::LOUNGE_AREA => false,
        UserRestriction::MESSAGING_AREA => false
      }
    end

    trait :login_ban do
      kind { UserRestriction::LOGIN_BAN }
      metadata { {} }
    end

    trait :posting_ban do
      kind { UserRestriction::POSTING_BAN }
    end

    trait :permanent do
      expires_at { nil }
    end

    trait :expired do
      starts_at { 2.days.ago }
      expires_at { 1.day.ago }
    end

    trait :revoked do
      revoked_at { Time.current }
      association :revoked_by, factory: [ :user, :admin ]
    end
  end
end

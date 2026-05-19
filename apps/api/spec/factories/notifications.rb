FactoryBot.define do
  factory :notification do
    association :recipient, factory: :user
    association :actor, factory: :user
    association :notifiable, factory: :post
    kind { 'mention' }
    metadata { {} }
    read_at { nil }

    trait :reply do
      kind { 'reply' }
    end

    trait :message do
      association :notifiable, factory: :message
      kind { 'message' }
    end
  end
end

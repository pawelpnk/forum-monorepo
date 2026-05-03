FactoryBot.define do
  factory :reaction do
    association :user
    association :reactable, factory: :post
    kind { 'like' }

    trait :dislike do
      kind { 'dislike' }
    end
  end
end

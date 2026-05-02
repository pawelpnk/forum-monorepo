FactoryBot.define do
  factory :topic do
    association :category
    association :user
    sequence(:title) { |n| "Topic #{n}" }
  end
end

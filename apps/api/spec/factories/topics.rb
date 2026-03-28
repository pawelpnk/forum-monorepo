FactoryBot.define do
  factory :topic do
    association :category
    sequence(:title) { |n| "Topic #{n}" }
  end
end

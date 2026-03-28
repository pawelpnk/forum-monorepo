FactoryBot.define do
  factory :post do
    association :topic
    sequence(:body) { |n| "Post body #{n}" }
  end
end

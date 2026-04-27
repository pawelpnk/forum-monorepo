FactoryBot.define do
  factory :post do
    association :topic
    user { topic.user }
    sequence(:body) { |n| "Post body #{n}" }
  end
end

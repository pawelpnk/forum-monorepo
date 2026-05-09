FactoryBot.define do
  factory :lounge_reply do
    association :lounge_post
    association :user
    sequence(:body) { |n| "Lounge reply body #{n}" }
  end
end

FactoryBot.define do
  factory :poll_option do
    association :poll
    sequence(:body) { |n| "Option #{n}" }
    sequence(:position) { |n| n - 1 }
  end
end

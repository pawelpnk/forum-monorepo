FactoryBot.define do
  factory :lounge_post do
    association :user
    sequence(:body) { |n| "Lounge post body #{n}" }
  end
end

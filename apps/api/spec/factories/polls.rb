FactoryBot.define do
  factory :poll do
    association :pollable, factory: :lounge_post
    sequence(:question) { |n| "Poll question #{n}?" }
  end
end

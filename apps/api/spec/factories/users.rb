FactoryBot.define do
  factory :user do
    sequence(:email) { |n| "user-#{n}@example.com" }
    sequence(:username) { |n| "user_#{n}" }
    password { 'password123' }
    password_confirmation { 'password123' }

    trait :admin do
      role { 'admin' }
    end
  end
end

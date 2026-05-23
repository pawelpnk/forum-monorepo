FactoryBot.define do
  factory :conversation_membership do
    association :conversation
    association :user
  end
end

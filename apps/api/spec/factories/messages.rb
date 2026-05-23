FactoryBot.define do
  factory :message do
    association :conversation
    body { 'Hello from a private message' }

    user do
      conversation.users.first
    end
  end
end

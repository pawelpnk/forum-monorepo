FactoryBot.define do
  factory :conversation do
    kind { 'direct' }
    title { nil }
    association :created_by, factory: :user

    transient do
      participant_users { nil }
    end

    after(:build) do |conversation, evaluator|
      next if conversation.conversation_memberships.any?

      users = evaluator.participant_users || [ conversation.created_by, create(:user) ]
      users.each do |user|
        conversation.conversation_memberships.build(user: user)
      end
    end

    trait :room do
      kind { 'room' }
      title { 'Project room' }

      after(:build) do |conversation, evaluator|
        conversation.conversation_memberships.clear
        users = evaluator.participant_users || [ conversation.created_by, create(:user) ]
        users.each do |user|
          conversation.conversation_memberships.build(user: user)
        end
      end
    end
  end
end

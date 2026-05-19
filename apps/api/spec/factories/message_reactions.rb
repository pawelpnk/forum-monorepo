FactoryBot.define do
  factory :message_reaction do
    association :message
    kind { 'heart' }

    user do
      message.conversation.users.where.not(id: message.user_id).first || message.user
    end
  end
end

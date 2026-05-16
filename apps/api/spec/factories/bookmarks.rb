FactoryBot.define do
  factory :bookmark do
    user
    association :bookmarkable, factory: :topic
  end
end

FactoryBot.define do
  factory :subscription do
    user
    association :subscribable, factory: :topic
    last_seen_at { Time.current }
  end
end

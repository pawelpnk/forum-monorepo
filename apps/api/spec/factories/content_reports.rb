FactoryBot.define do
  factory :content_report do
    association :reporter, factory: :user
    association :reportable, factory: :post
    status { 'pending' }
    reason { 'Spam or abuse' }

    trait :reviewed do
      status { 'reviewed' }
      association :reviewed_by, factory: [ :user, :admin ]
      reviewed_at { Time.current }
      resolution_note { 'Reviewed' }
    end
  end
end

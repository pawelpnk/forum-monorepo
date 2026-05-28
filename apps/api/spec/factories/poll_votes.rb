FactoryBot.define do
  factory :poll_vote do
    association :poll
    association :user

    after(:build) do |poll_vote|
      poll_vote.poll_option ||= build(:poll_option, poll: poll_vote.poll)
    end
  end
end

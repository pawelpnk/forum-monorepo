RSpec.describe Subscriptions::ListQuery do
  describe '#call' do
    subject(:result) { described_class.new(user: user).call }

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:old_topic) { create(:topic, title: 'Old topic') }
    let(:new_topic) { create(:topic, title: 'New topic') }
    let(:other_topic) { create(:topic, title: 'Other topic') }
    let(:lounge_author) { create(:user) }
    let(:lounge_post) { create(:lounge_post, user: lounge_author) }
    let(:old_subscription) { create(:subscription, user: user, subscribable: old_topic, created_at: 2.days.ago) }
    let(:new_subscription) { create(:subscription, user: user, subscribable: new_topic, created_at: 1.day.ago) }
    let(:lounge_subscription) do
      create(:subscription, user: user, subscribable: lounge_post, created_at: 12.hours.ago)
    end
    let(:other_subscription) do
      create(:subscription, user: other_user, subscribable: other_topic, created_at: Time.current)
    end
    let(:subscriptions) do
      old_subscription
      new_subscription
      lounge_subscription
      other_subscription
    end

    it 'returns current user subscriptions newest first' do
      subscriptions

      expect(result).to eq([ lounge_subscription, new_subscription, old_subscription ])
      expect(result).not_to include(have_attributes(user: other_user))
    end

    it 'preloads subscribable records' do
      subscriptions

      expect(result).to all(satisfy { |subscription| subscription.association(:subscribable).loaded? })
    end

    it 'preloads user for LoungePost subscribables' do
      subscriptions

      lounge_post = result.find { |subscription| subscription.subscribable_type == 'LoungePost' }.subscribable

      expect(lounge_post.association(:user)).to be_loaded
    end

    it 'keeps topic subscriptions usable' do
      subscriptions

      topic_subscription = result.find { |subscription| subscription.subscribable == new_topic }

      expect(topic_subscription.subscribable).to eq(new_topic)
    end
  end
end

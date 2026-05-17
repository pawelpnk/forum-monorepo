RSpec.describe Subscriptions::ListQuery do
  describe '#call' do
    subject(:result) { described_class.new(user: user).call }

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:old_topic) { create(:topic, title: 'Old topic') }
    let(:new_topic) { create(:topic, title: 'New topic') }
    let(:other_topic) { create(:topic, title: 'Other topic') }
    let(:old_subscription) { create(:subscription, user: user, subscribable: old_topic, created_at: 2.days.ago) }
    let(:new_subscription) { create(:subscription, user: user, subscribable: new_topic, created_at: 1.day.ago) }
    let(:other_subscription) do
      create(:subscription, user: other_user, subscribable: other_topic, created_at: Time.current)
    end
    let(:subscriptions) do
      old_subscription
      new_subscription
      other_subscription
    end

    it 'returns current user subscriptions newest first' do
      subscriptions

      expect(result).to eq([ new_subscription, old_subscription ])
      expect(result).not_to include(have_attributes(user: other_user))
    end
  end
end

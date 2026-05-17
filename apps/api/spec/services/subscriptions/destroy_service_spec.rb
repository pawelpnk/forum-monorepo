RSpec.describe Subscriptions::DestroyService do
  describe '#call' do
    subject(:destroy_subscription) do
      described_class.new(
        user: user,
        subscribable_type: subscribable_type,
        subscribable_id: subscribable_id
      ).call
    end

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:topic) { create(:topic) }
    let(:subscribable_type) { 'Topic' }
    let(:subscribable_id) { topic.id }
    let(:subscription) { create(:subscription, user: user, subscribable: topic) }
    let(:other_subscription) { create(:subscription, user: other_user, subscribable: topic) }

    it 'destroys existing subscription' do
      subscription

      expect do
        destroy_subscription
      end.to change(Subscription, :count).by(-1)
    end

    it 'is idempotent when subscription does not exist' do
      expect do
        destroy_subscription
      end.not_to change(Subscription, :count)
    end

    it "only destroys current user's subscription" do
      other_subscription

      expect do
        destroy_subscription
      end.not_to change(Subscription, :count)

      expect(other_subscription.reload).to be_present
    end
  end
end

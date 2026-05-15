# rubocop:disable RSpec/ExampleLength
RSpec.describe Subscriptions::DestroyService do
  describe '#call' do
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:topic) { create(:topic) }

    it 'destroys existing subscription' do
      create(:subscription, user: user, subscribable: topic)

      expect do
        described_class.new(
          user: user,
          subscribable_type: 'Topic',
          subscribable_id: topic.id
        ).call
      end.to change(Subscription, :count).by(-1)
    end

    it 'is idempotent when subscription does not exist' do
      expect do
        described_class.new(
          user: user,
          subscribable_type: 'Topic',
          subscribable_id: topic.id
        ).call
      end.not_to change(Subscription, :count)
    end

    it "only destroys current user's subscription" do
      other_subscription = create(:subscription, user: other_user, subscribable: topic)

      expect do
        described_class.new(
          user: user,
          subscribable_type: 'Topic',
          subscribable_id: topic.id
        ).call
      end.not_to change(Subscription, :count)

      expect(other_subscription.reload).to be_present
    end
  end
end
# rubocop:enable RSpec/ExampleLength

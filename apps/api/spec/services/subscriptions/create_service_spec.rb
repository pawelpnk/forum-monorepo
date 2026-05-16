# rubocop:disable RSpec/ExampleLength, RSpec/MultipleExpectations
RSpec.describe Subscriptions::CreateService do
  describe '#call' do
    let(:user) { create(:user) }
    let(:category) { create(:category) }
    let(:topic) { create(:topic, category: category) }
    let(:subscription_limit_records) do
      create_list(:topic, 5, category: category).map do |followed_topic|
        create(:subscription, user: user, subscribable: followed_topic)
      end
    end

    it 'creates subscription, sets last_seen_at, and returns created status' do
      result = nil

      expect do
        result = described_class.new(
          user: user,
          subscribable_type: 'Topic',
          subscribable_id: topic.id
        ).call
      end.to change(Subscription, :count).by(1)

      expect(result.subscription).to eq(user.subscriptions.find_by!(subscribable: topic))
      expect(result.subscription.last_seen_at).to be_present
      expect(result.status).to eq(:created)
    end

    it 'returns ok status for existing subscription without duplicating' do
      subscription = create(:subscription, user: user, subscribable: topic)

      expect do
        result = described_class.new(
          user: user,
          subscribable_type: 'Topic',
          subscribable_id: topic.id
        ).call

        expect(result.subscription).to eq(subscription)
        expect(result.status).to eq(:ok)
      end.not_to change(Subscription, :count)
    end

    it 'enforces subscription limit' do
      subscription_limit_records

      expect do
        described_class.new(
          user: user,
          subscribable_type: 'Topic',
          subscribable_id: topic.id
        ).call
      end.to raise_error(ForbiddenError, 'Subscription limit reached')

      expect(user.subscriptions.count).to eq(5)
    end
  end
end
# rubocop:enable RSpec/ExampleLength, RSpec/MultipleExpectations

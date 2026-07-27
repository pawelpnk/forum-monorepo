RSpec.describe Subscriptions::CreateResponseService do
  describe '#call' do
    subject(:create_response) do
      described_class.new(
        user: user,
        subscribable_type: subscribable_type,
        subscribable_id: subscribable_id
      ).call
    end

    let(:user) { create(:user) }
    let(:category) { create(:category) }
    let(:topic) { create(:topic, category: category, title: 'Followed topic') }
    let(:subscribable_type) { 'Topic' }
    let(:subscribable_id) { topic.id }
    let(:subscription) { create(:subscription, user: user, subscribable: topic) }

    it 'creates a new subscription' do
      expect { create_response }.to change(Subscription, :count).by(1)
    end

    it 'returns created status for a new subscription' do
      expect(create_response[:status]).to eq(:created)
    end

    it 'sets last_seen_at for a new subscription' do
      response = create_response

      created_subscription = user.subscriptions.find_by!(subscribable: topic)

      expect(created_subscription.last_seen_at).to be_present
      expect(response[:status]).to eq(:created)
    end

    it 'returns final payload with subscription built by item builder' do
      subscription_payload = { id: topic.id, title: 'Followed topic' }
      item_builder = instance_double(Subscriptions::ItemBuilder, call: subscription_payload)
      allow(Subscriptions::ItemBuilder).to receive(:new).and_return(item_builder)

      response = create_response
      created_subscription = user.subscriptions.find_by!(subscribable: topic)

      expect(Subscriptions::ItemBuilder).to have_received(:new).with(subscription: created_subscription)
      expect(response).to eq(payload: { subscription: subscription_payload }, status: :created)
    end

    it 'returns existing subscription with ok status without duplicating' do
      subscription

      expect do
        expect(create_response[:status]).to eq(:ok)
      end.not_to change(Subscription, :count)
    end

    it 'keeps existing last_seen_at' do
      subscription.update!(last_seen_at: 2.days.ago)
      original_last_seen_at = subscription.last_seen_at

      create_response

      expect(subscription.reload.last_seen_at.to_i).to eq(original_last_seen_at.to_i)
    end

    it 'raises forbidden error when creating a new subscription over the limit' do
      create_list(:topic, 5, category: category).each do |followed_topic|
        create(:subscription, user: user, subscribable: followed_topic)
      end

      expect { create_response }.to raise_error(ForbiddenError, 'Subscription limit reached')
    end

    it 'does not raise for an existing subscription over the limit' do
      subscription
      create_list(:topic, 4, category: category).each do |followed_topic|
        create(:subscription, user: user, subscribable: followed_topic)
      end

      expect do
        expect(create_response[:status]).to eq(:ok)
      end.not_to change(Subscription, :count)
    end

    it 'returns payload and status' do
      response = create_response

      expect(response[:payload]).to include(subscription: hash_including(type: 'Topic', id: topic.id))
      expect(response[:status]).to eq(:created)
    end
  end
end

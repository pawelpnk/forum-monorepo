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
    let(:subscription_payload) { { id: topic.id, title: 'Followed topic' } }

    it 'creates a subscription through create service behavior' do
      expect { create_response }.to change(Subscription, :count).by(1)
    end

    it 'returns created status for a new subscription' do
      expect(create_response[:status]).to eq(:created)
    end

    it 'returns ok status for an existing subscription without duplicating' do
      create(:subscription, user: user, subscribable: topic)

      expect { expect(create_response[:status]).to eq(:ok) }.not_to change(Subscription, :count)
    end

    context 'with a create service result' do
      let(:subscription) { instance_double(Subscription) }
      let(:result) { Subscriptions::CreateService::Result.new(subscription: subscription, status: :created) }
      let(:create_service) { instance_double(Subscriptions::CreateService, call: result) }
      let(:item_builder) { instance_double(Subscriptions::ItemBuilder, call: subscription_payload) }

      before do
        allow(Subscriptions::CreateService).to receive(:new).and_return(create_service)
        allow(Subscriptions::ItemBuilder).to receive(:new).and_return(item_builder)
      end

      it 'builds subscription payload with item builder' do
        create_response

        expect(Subscriptions::ItemBuilder).to have_received(:new).with(subscription: subscription)
        expect(item_builder).to have_received(:call)
      end

      it 'returns payload and status from the result' do
        expect(create_response).to eq(payload: { subscription: subscription_payload }, status: :created)
      end
    end

    it 'returns payload and status' do
      response = create_response

      expect(response[:payload]).to include(subscription: hash_including(type: 'Topic', id: topic.id))
      expect(response[:status]).to eq(:created)
    end
  end
end

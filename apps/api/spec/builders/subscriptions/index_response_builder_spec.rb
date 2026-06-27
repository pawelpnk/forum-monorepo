RSpec.describe Subscriptions::IndexResponseBuilder do
  describe '#call' do
    subject(:build_response) { described_class.new(user: user).call }

    let(:user) { create(:user) }
    let(:subscriptions) { [ instance_double(Subscription) ] }
    let(:list_query) { instance_double(Subscriptions::ListQuery, call: subscriptions) }
    let(:grouped_payload) { { topics: [ { id: 1 } ], lounge_posts: [ { id: 2 } ] } }
    let(:grouped_response_builder) { instance_double(Subscriptions::GroupedResponseBuilder, call: grouped_payload) }

    before do
      allow(Subscriptions::ListQuery).to receive(:new).and_return(list_query)
      allow(Subscriptions::GroupedResponseBuilder).to receive(:new).and_return(grouped_response_builder)
    end

    it 'calls list query with user' do
      build_response

      expect(Subscriptions::ListQuery).to have_received(:new).with(user: user)
      expect(list_query).to have_received(:call)
    end

    it 'builds grouped response with subscriptions and current user' do
      build_response

      expect(Subscriptions::GroupedResponseBuilder).to have_received(:new).with(
        subscriptions: subscriptions,
        current_user: user
      )
      expect(grouped_response_builder).to have_received(:call)
    end

    it 'returns grouped response payload' do
      expect(build_response).to eq(grouped_payload)
    end

    it 'preserves grouped response shape' do
      expect(build_response.keys).to contain_exactly(:topics, :lounge_posts)
    end
  end
end

RSpec.describe UserFollows::CreateResponseService do
  describe '#call' do
    subject(:create_response) { described_class.new(user: user, followed_id: followed_id).call }

    let(:user) { create(:user) }
    let(:followed) { create(:user, username: 'alice') }
    let(:followed_id) { followed.id }
    let(:user_payload) { { id: followed.id, username: 'alice' } }

    it 'creates a follow through create service behavior' do
      expect { create_response }.to change(UserFollow, :count).by(1)
    end

    it 'returns created status for a new follow' do
      expect(create_response[:status]).to eq(:created)
    end

    it 'returns ok status for an existing follow without duplicating' do
      create(:user_follow, follower: user, followed: followed)

      expect { expect(create_response[:status]).to eq(:ok) }.not_to change(UserFollow, :count)
    end

    context 'with a create service result' do
      let(:user_follow) { instance_double(UserFollow) }
      let(:result) { UserFollows::CreateService::Result.new(user_follow: user_follow, status: :created) }
      let(:create_service) { instance_double(UserFollows::CreateService, call: result) }
      let(:item_builder) { instance_double(UserFollows::ItemBuilder, call: user_payload) }

      before do
        allow(UserFollows::CreateService).to receive(:new).and_return(create_service)
        allow(UserFollows::ItemBuilder).to receive(:new).and_return(item_builder)
      end

      it 'builds user payload with item builder' do
        create_response

        expect(UserFollows::ItemBuilder).to have_received(:new).with(user_follow: user_follow)
        expect(item_builder).to have_received(:call)
      end

      it 'returns payload and status from the result' do
        expect(create_response).to eq(payload: { user: user_payload }, status: :created)
      end
    end

    it 'returns payload and status' do
      response = create_response

      expect(response[:payload]).to include(user: hash_including(id: followed.id, username: 'alice'))
      expect(response[:status]).to eq(:created)
    end
  end
end

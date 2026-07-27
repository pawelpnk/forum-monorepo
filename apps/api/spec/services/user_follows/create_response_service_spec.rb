RSpec.describe UserFollows::CreateResponseService do
  describe '#call' do
    subject(:create_response) { described_class.new(user: user, followed_id: followed_id).call }

    let(:user) { create(:user) }
    let(:followed) { create(:user, username: 'alice') }
    let(:followed_id) { followed.id }
    let(:user_follow) { create(:user_follow, follower: user, followed: followed) }

    it 'raises record not found when followed user is missing' do
      missing_id = User.maximum(:id).to_i + 1
      service = described_class.new(user: user, followed_id: missing_id)

      expect { service.call }.to raise_error(ActiveRecord::RecordNotFound)
    end

    context 'when trying to follow self' do
      let(:followed_id) { user.id }

      it 'raises forbidden error' do
        expect { create_response }.to raise_error(ForbiddenError, 'You cannot follow yourself')
      end
    end

    it 'creates a new user follow' do
      expect { create_response }.to change(UserFollow, :count).by(1)
    end

    it 'returns created status for a new follow' do
      expect(create_response[:status]).to eq(:created)
    end

    it 'returns final payload with user built by item builder' do
      user_payload = { id: followed.id, username: 'alice' }
      item_builder = instance_double(UserFollows::ItemBuilder, call: user_payload)
      allow(UserFollows::ItemBuilder).to receive(:new).and_return(item_builder)

      response = create_response
      created_follow = user.following_relationships.find_by!(followed: followed)

      expect(UserFollows::ItemBuilder).to have_received(:new).with(user_follow: created_follow)
      expect(response).to eq(payload: { user: user_payload }, status: :created)
    end

    it 'returns existing user follow with ok status without duplicating' do
      user_follow

      expect do
        expect(create_response[:status]).to eq(:ok)
      end.not_to change(UserFollow, :count)
    end

    it 'raises forbidden error when creating a new follow over the limit' do
      create_list(:user, UserFollow::MAX_FOLLOWING).each do |target_user|
        create(:user_follow, follower: user, followed: target_user)
      end

      expect { create_response }.to raise_error(ForbiddenError, 'User follow limit reached')
    end

    it 'does not raise for an existing follow over the limit' do
      user_follow
      create_list(:user, UserFollow::MAX_FOLLOWING - 1).each do |target_user|
        create(:user_follow, follower: user, followed: target_user)
      end

      expect do
        expect(create_response[:status]).to eq(:ok)
      end.not_to change(UserFollow, :count)
    end

    it 'returns payload and status' do
      response = create_response

      expect(response[:payload]).to include(user: hash_including(id: followed.id, username: 'alice'))
      expect(response[:status]).to eq(:created)
    end
  end
end

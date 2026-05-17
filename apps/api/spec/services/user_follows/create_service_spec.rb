RSpec.describe UserFollows::CreateService do
  describe '#call' do
    subject(:create_follow) { described_class.new(user: user, followed_id: followed_id).call }

    let(:user) { create(:user) }
    let(:followed) { create(:user) }
    let(:followed_id) { followed.id }
    let(:user_follow) { create(:user_follow, follower: user, followed: followed) }
    let(:follow_limit_records) do
      create_list(:user, 20).map do |target_user|
        create(:user_follow, follower: user, followed: target_user)
      end
    end

    it 'creates follow and returns created status' do
      result = nil

      expect do
        result = create_follow
      end.to change(UserFollow, :count).by(1)

      expect(result.user_follow).to eq(user.following_relationships.find_by!(followed: followed))
      expect(result.status).to eq(:created)
    end

    it 'returns ok status for existing follow without duplicating' do
      user_follow

      expect do
        result = create_follow

        expect(result.user_follow).to eq(user_follow)
        expect(result.status).to eq(:ok)
      end.not_to change(UserFollow, :count)
    end

    context 'when trying to follow self' do
      let(:followed_id) { user.id }

      it 'prevents self-follow' do
        expect do
          create_follow
        end.to raise_error(ForbiddenError, 'You cannot follow yourself')

        expect(user.following_relationships.count).to eq(0)
      end
    end

    it 'enforces follow limit' do
      follow_limit_records

      expect do
        create_follow
      end.to raise_error(ForbiddenError, 'User follow limit reached')

      expect(user.following_relationships.count).to eq(20)
    end
  end
end

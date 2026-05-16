# rubocop:disable RSpec/ExampleLength, RSpec/MultipleExpectations
RSpec.describe UserFollows::CreateService do
  describe '#call' do
    let(:user) { create(:user) }
    let(:followed) { create(:user) }
    let(:follow_limit_records) do
      create_list(:user, 20).map do |target_user|
        create(:user_follow, follower: user, followed: target_user)
      end
    end

    it 'creates follow and returns created status' do
      result = nil

      expect do
        result = described_class.new(user: user, followed_id: followed.id).call
      end.to change(UserFollow, :count).by(1)

      expect(result.user_follow).to eq(user.following_relationships.find_by!(followed: followed))
      expect(result.status).to eq(:created)
    end

    it 'returns ok status for existing follow without duplicating' do
      user_follow = create(:user_follow, follower: user, followed: followed)

      expect do
        result = described_class.new(user: user, followed_id: followed.id).call

        expect(result.user_follow).to eq(user_follow)
        expect(result.status).to eq(:ok)
      end.not_to change(UserFollow, :count)
    end

    it 'prevents self-follow' do
      expect do
        described_class.new(user: user, followed_id: user.id).call
      end.to raise_error(ForbiddenError, 'You cannot follow yourself')

      expect(user.following_relationships.count).to eq(0)
    end

    it 'enforces follow limit' do
      follow_limit_records

      expect do
        described_class.new(user: user, followed_id: followed.id).call
      end.to raise_error(ForbiddenError, 'User follow limit reached')

      expect(user.following_relationships.count).to eq(20)
    end
  end
end
# rubocop:enable RSpec/ExampleLength, RSpec/MultipleExpectations

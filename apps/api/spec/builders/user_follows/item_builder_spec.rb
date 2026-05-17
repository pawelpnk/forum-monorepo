RSpec.describe UserFollows::ItemBuilder do
  describe '#call' do
    subject(:result) { described_class.new(user_follow: user_follow).call }

    let(:follower) { create(:user) }
    let(:followed) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:user_follow) { create(:user_follow, follower: follower, followed: followed) }
    let(:expected_item) do
      {
        id: followed.id,
        username: 'alice',
        role: 'member',
        url: '/users/alice',
        followed_at: user_follow.created_at
      }
    end

    it 'builds item without exposing email' do
      expect(result).to include(expected_item)
      expect(result.values).not_to include('alice@example.com')
    end
  end
end

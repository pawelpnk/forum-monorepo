RSpec.describe UserFollows::ItemBuilder do
  describe '#call' do
    let(:follower) { create(:user) }
    let(:followed) { create(:user, username: 'alice', email: 'alice@example.com') }

    it 'builds item without exposing email' do  # rubocop:disable RSpec/ExampleLength
      user_follow = create(:user_follow, follower: follower, followed: followed)

      result = described_class.new(user_follow: user_follow).call

      expect(result).to include(
        id: followed.id,
        username: 'alice',
        role: 'member',
        url: '/users/alice',
        followed_at: user_follow.created_at
      )
      expect(result.values).not_to include('alice@example.com')
    end
  end
end

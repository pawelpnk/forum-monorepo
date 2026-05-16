RSpec.describe UserFollows::ListQuery do
  describe '#call' do
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:old_followed) { create(:user, username: 'old_followed') }
    let(:new_followed) { create(:user, username: 'new_followed') }
    let(:other_followed) { create(:user, username: 'other_followed') }

    it 'returns current user follows newest first' do
      old_follow = create(:user_follow, follower: user, followed: old_followed, created_at: 2.days.ago)
      new_follow = create(:user_follow, follower: user, followed: new_followed, created_at: 1.day.ago)
      create(:user_follow, follower: other_user, followed: other_followed, created_at: Time.current)

      result = described_class.new(user: user).call

      expect(result).to eq([ new_follow, old_follow ])
      expect(result).not_to include(have_attributes(follower: other_user))
    end
  end
end

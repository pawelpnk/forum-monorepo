RSpec.describe UserFollows::ListQuery do
  describe '#call' do
    subject(:result) { described_class.new(user: user).call }

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:old_followed) { create(:user, username: 'old_followed') }
    let(:new_followed) { create(:user, username: 'new_followed') }
    let(:other_followed) { create(:user, username: 'other_followed') }
    let(:old_follow) { create(:user_follow, follower: user, followed: old_followed, created_at: 2.days.ago) }
    let(:new_follow) { create(:user_follow, follower: user, followed: new_followed, created_at: 1.day.ago) }
    let(:other_follow) do
      create(:user_follow, follower: other_user, followed: other_followed, created_at: Time.current)
    end
    let(:follows) do
      old_follow
      new_follow
      other_follow
    end

    it 'returns current user follows newest first' do
      follows

      expect(result).to eq([ new_follow, old_follow ])
      expect(result).not_to include(have_attributes(follower: other_user))
    end
  end
end

RSpec.describe UserFollows::DestroyService do
  describe '#call' do
    subject(:destroy_follow) { described_class.new(user: user, followed_id: followed.id).call }

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:followed) { create(:user) }
    let(:user_follow) { create(:user_follow, follower: user, followed: followed) }
    let(:other_follow) { create(:user_follow, follower: other_user, followed: followed) }

    it 'destroys existing follow' do
      user_follow

      expect do
        destroy_follow
      end.to change(UserFollow, :count).by(-1)
    end

    it 'is idempotent when follow does not exist' do
      expect do
        destroy_follow
      end.not_to change(UserFollow, :count)
    end

    it "only destroys current user's follow" do
      other_follow

      expect do
        destroy_follow
      end.not_to change(UserFollow, :count)

      expect(other_follow.reload).to be_present
    end
  end
end

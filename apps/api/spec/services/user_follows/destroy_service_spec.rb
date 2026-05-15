# rubocop:disable RSpec/ExampleLength
RSpec.describe UserFollows::DestroyService do
  describe '#call' do
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:followed) { create(:user) }

    it 'destroys existing follow' do
      create(:user_follow, follower: user, followed: followed)

      expect do
        described_class.new(user: user, followed_id: followed.id).call
      end.to change(UserFollow, :count).by(-1)
    end

    it 'is idempotent when follow does not exist' do
      expect do
        described_class.new(user: user, followed_id: followed.id).call
      end.not_to change(UserFollow, :count)
    end

    it "only destroys current user's follow" do
      other_follow = create(:user_follow, follower: other_user, followed: followed)

      expect do
        described_class.new(user: user, followed_id: followed.id).call
      end.not_to change(UserFollow, :count)

      expect(other_follow.reload).to be_present
    end
  end
end
# rubocop:enable RSpec/ExampleLength

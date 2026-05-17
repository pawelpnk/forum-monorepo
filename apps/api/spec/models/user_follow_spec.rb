RSpec.describe UserFollow, type: :model do
  describe 'associations' do
    it 'belongs to a follower user' do
      association = described_class.reflect_on_association(:follower)

      expect(association.macro).to eq(:belongs_to)
      expect(association.options[:class_name]).to eq('User')
    end

    it 'belongs to a followed user' do
      association = described_class.reflect_on_association(:followed)

      expect(association.macro).to eq(:belongs_to)
      expect(association.options[:class_name]).to eq('User')
    end
  end

  describe 'validations' do
    let(:follower) { create(:user) }
    let(:followed) { create(:user) }
    let(:existing_user_follow) { create(:user_follow, follower: follower, followed: followed) }
    let(:follow_limit_relationships) do
      described_class::MAX_FOLLOWING.times.map do |index|
        target = create(:user, username: "followed_#{index}", email: "followed-#{index}@example.com")

        create(:user_follow, follower: follower, followed: target)
      end
    end

    it 'allows a user to follow another user' do
      user_follow = build(:user_follow, follower: follower, followed: followed)

      expect(user_follow).to be_valid
    end

    it 'prevents self-follow' do
      user_follow = build(:user_follow, follower: follower, followed: follower)

      expect(user_follow).not_to be_valid
      expect(user_follow.errors[:followed]).to include('You cannot follow yourself')
    end

    it 'prevents duplicate follows' do
      existing_user_follow
      duplicate = build(:user_follow, follower: follower, followed: followed)

      expect(duplicate).not_to be_valid
      expect(duplicate.errors[:followed_id]).to be_present
    end

    it 'enforces max followed users' do
      follow_limit_relationships

      user_follow = build(:user_follow, follower: follower, followed: followed)

      expect(user_follow).not_to be_valid
      expect(user_follow.errors[:base]).to include('User follow limit reached')
    end
  end

  describe '.limit_reached?' do
    let(:follower) { create(:user) }
    let(:followed) { create(:user) }
    let(:user_follow) { create(:user_follow, follower: follower, followed: followed) }
    let(:follow_limit_relationships) do
      described_class::MAX_FOLLOWING.times.map do |index|
        target = create(:user, username: "limit_#{index}", email: "limit-#{index}@example.com")

        create(:user_follow, follower: follower, followed: target)
      end
    end

    it 'returns false below the follow limit' do
      user_follow

      expect(described_class.limit_reached?(follower)).to be(false)
    end

    it 'returns true at the follow limit' do
      follow_limit_relationships

      expect(described_class.limit_reached?(follower)).to be(true)
    end
  end
end

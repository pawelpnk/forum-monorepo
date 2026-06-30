RSpec.describe User, type: :model do
  describe '#online?' do
    subject(:result) { user.online? }

    let(:user) { build(:user, last_seen_at: last_seen_at) }

    context 'when last_seen_at is nil' do
      let(:last_seen_at) { nil }

      it 'returns false' do
        expect(result).to be(false)
      end
    end

    context 'when last_seen_at is within online window' do
      let(:last_seen_at) { 4.minutes.ago }

      it 'returns true' do
        expect(result).to be(true)
      end
    end

    context 'when last_seen_at is older than online window' do
      let(:last_seen_at) { 6.minutes.ago }

      it 'returns false' do
        expect(result).to be(false)
      end
    end
  end

  describe 'follow associations' do
    it 'has following and follower relationships' do
      following_association = described_class.reflect_on_association(:following_relationships)
      followed_association = described_class.reflect_on_association(:followed_relationships)

      expect(following_association.macro).to eq(:has_many)
      expect(following_association.options[:class_name]).to eq('UserFollow')
      expect(followed_association.macro).to eq(:has_many)
      expect(followed_association.options[:class_name]).to eq('UserFollow')
    end
  end

  describe '#bookmarked?' do
    let(:user) { create(:user) }
    let(:topic) { create(:topic) }
    let(:bookmark) { create(:bookmark, user: user, bookmarkable: topic) }

    it 'returns true when the user has bookmarked the record' do
      bookmark

      expect(user.bookmarked?(topic)).to be(true)
    end

    it 'returns false when the user has not bookmarked the record' do
      expect(user.bookmarked?(topic)).to be(false)
    end
  end

  describe '#subscribed?' do
    let(:user) { create(:user) }
    let(:topic) { create(:topic) }
    let(:subscription) { create(:subscription, user: user, subscribable: topic) }

    it 'returns true when the user has subscribed to the record' do
      subscription

      expect(user.subscribed?(topic)).to be(true)
    end

    it 'returns false when the user has not subscribed to the record' do
      expect(user.subscribed?(topic)).to be(false)
    end
  end

  describe '#followed_by?' do
    let(:profile_user) { create(:user) }
    let(:viewer) { create(:user) }
    let(:user_follow) { create(:user_follow, follower: viewer, followed: profile_user) }

    it 'returns true when the viewer follows the profile user' do
      user_follow

      expect(profile_user.followed_by?(viewer)).to be(true)
    end

    it 'returns false for guests or non-followers' do
      expect(profile_user.followed_by?(viewer)).to be(false)
      expect(profile_user.followed_by?(nil)).to be(false)
    end
  end

  describe '#followable_by?' do
    let(:profile_user) { create(:user) }
    let(:viewer) { create(:user) }
    let(:user_follow) { create(:user_follow, follower: viewer, followed: profile_user) }
    let(:follow_limit_relationships) do
      UserFollow::MAX_FOLLOWING.times.map do |index|
        target = create(:user, username: "followable_#{index}", email: "followable-#{index}@example.com")

        create(:user_follow, follower: viewer, followed: target)
      end
    end
    let(:remaining_follow_limit_relationships) do
      (UserFollow::MAX_FOLLOWING - 1).times.map do |index|
        target = create(:user, username: "still_followable_#{index}", email: "still-followable-#{index}@example.com")

        create(:user_follow, follower: viewer, followed: target)
      end
    end

    it 'returns true for another authenticated user' do
      expect(profile_user.followable_by?(viewer)).to be(true)
    end

    it 'returns false for guests and self' do
      expect(profile_user.followable_by?(nil)).to be(false)
      expect(profile_user.followable_by?(profile_user)).to be(false)
    end

    it 'returns false for self even when the user has reached the follow limit' do
      UserFollow::MAX_FOLLOWING.times do |index|
        target = create(:user, username: "self_followable_#{index}", email: "self-followable-#{index}@example.com")

        create(:user_follow, follower: profile_user, followed: target)
      end

      expect(profile_user.followable_by?(profile_user)).to be(false)
    end

    it 'returns false when the viewer has reached the follow limit' do
      follow_limit_relationships

      expect(profile_user.followable_by?(viewer)).to be(false)
    end

    it 'returns true for an already-followed user even when the viewer has reached the follow limit' do
      user_follow
      remaining_follow_limit_relationships

      expect(profile_user.followable_by?(viewer)).to be(true)
    end
  end
end

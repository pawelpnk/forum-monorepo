RSpec.describe LoungePost, type: :model do
  describe 'associations' do
    it 'belongs to a user' do
      expect(described_class.reflect_on_association(:user).macro).to eq(:belongs_to)
    end

    it 'has many lounge replies' do
      association = described_class.reflect_on_association(:lounge_replies)

      expect(association.macro).to eq(:has_many)
      expect(association.options[:dependent]).to eq(:destroy)
    end

    it 'has many reactions as a reactable' do
      association = described_class.reflect_on_association(:reactions)

      expect(association.macro).to eq(:has_many)
      expect(association.options[:as]).to eq(:reactable)
      expect(association.options[:dependent]).to eq(:destroy)
    end

    it 'has many notifications as a notifiable' do
      association = described_class.reflect_on_association(:notifications)

      expect(association.macro).to eq(:has_many)
      expect(association.options[:as]).to eq(:notifiable)
      expect(association.options[:dependent]).to eq(:destroy)
    end
  end

  describe 'validations' do
    it 'requires body' do
      lounge_post = build(:lounge_post, body: nil)

      expect(lounge_post).not_to be_valid
    end

    it 'limits body to 10,000 characters' do
      lounge_post = build(:lounge_post, body: 'a' * 10_001)

      expect(lounge_post).not_to be_valid
    end
  end

  describe '#editable_by?' do
    let(:owner) { create(:user) }
    let(:other_user) { create(:user) }
    let(:admin) { create(:user, :admin) }
    let(:lounge_post) { create(:lounge_post, user: owner) }

    it 'returns true for owner within 15 minutes' do
      expect(lounge_post.editable_by?(owner)).to be(true)
    end

    it 'returns false for owner after 15 minutes' do
      lounge_post.update!(created_at: 16.minutes.ago)

      expect(lounge_post.editable_by?(owner)).to be(false)
    end

    it 'returns true for admin' do
      lounge_post.update!(created_at: 16.minutes.ago)

      expect(lounge_post.editable_by?(admin)).to be(true)
    end

    it 'returns false for non-owner' do
      expect(lounge_post.editable_by?(other_user)).to be(false)
    end
  end

  describe '#deletable_by?' do
    let(:member) { create(:user) }
    let(:admin) { create(:user, :admin) }
    let(:lounge_post) { create(:lounge_post) }

    it 'returns true for admin only' do
      expect(lounge_post.deletable_by?(admin)).to be(true)
      expect(lounge_post.deletable_by?(member)).to be(false)
      expect(lounge_post.deletable_by?(nil)).to be(false)
    end
  end

  describe '#reactable_by?' do
    let(:owner) { create(:user) }
    let(:other_user) { create(:user) }
    let(:lounge_post) { create(:lounge_post, user: owner) }

    it 'returns false for owner, true for authenticated non-owner, and false for nil' do
      expect(lounge_post.reactable_by?(owner)).to be(false)
      expect(lounge_post.reactable_by?(other_user)).to be(true)
      expect(lounge_post.reactable_by?(nil)).to be(false)
    end
  end

  describe '#reportable_by?' do
    subject(:result) { lounge_post.reportable_by?(candidate_user) }

    let(:owner) { create(:user) }
    let(:other_user) { create(:user) }
    let(:lounge_post) { create(:lounge_post, user: owner) }
    let(:candidate_user) { other_user }

    context 'when user is nil' do
      let(:candidate_user) { nil }

      it 'returns false' do
        expect(result).to be(false)
      end
    end

    context 'when user is the author' do
      let(:candidate_user) { owner }

      it 'returns false' do
        expect(result).to be(false)
      end
    end

    context 'when user is an authenticated non-author' do
      it 'returns true' do
        expect(result).to be(true)
      end
    end
  end

  describe '#mentioned_users' do
    let(:author) { create(:user, username: 'author', email: 'author@example.com') }
    let(:alice) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:lounge_post) { build(:lounge_post, user: author, body: 'Hi @alice @author @ghost') }

    it 'returns active mentioned users from the shared extractor' do
      alice

      expect(lounge_post.mentioned_users).to eq([ alice ])
    end
  end

  describe 'mention notification callback' do
    before do
      allow(Notifications::CreateMentionNotificationsJob).to receive(:perform_async)
    end

    it 'does not enqueue the mention job for plain text' do
      create(:lounge_post, body: 'Plain lounge post body')

      expect(Notifications::CreateMentionNotificationsJob).not_to have_received(:perform_async)
    end

    it 'enqueues the mention job for mention-like text' do
      lounge_post = create(:lounge_post, body: 'Hi @ghost')

      expect(Notifications::CreateMentionNotificationsJob).to have_received(:perform_async).with(
        described_class.name,
        lounge_post.id
      )
    end
  end
end

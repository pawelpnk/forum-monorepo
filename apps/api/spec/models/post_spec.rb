RSpec.describe Post, type: :model do
  describe '#reaction_score' do
    let(:post_record) { create(:post) }
    let(:like_reactions) { create_list(:reaction, 2, reactable: post_record, kind: 'like') }
    let(:dislike_reaction) { create(:reaction, :dislike, reactable: post_record) }

    it 'returns likes minus dislikes' do
      like_reactions
      dislike_reaction

      expect(post_record.reaction_score).to eq(1)
    end

    it 'uses loaded reactions when available' do
      like_reactions
      dislike_reaction
      post_record.reactions.load

      expect(post_record.reaction_score).to eq(1)
    end
  end

  describe '#reaction_for' do
    let(:post_record) { create(:post) }
    let(:user) { create(:user) }
    let(:reaction) { create(:reaction, :dislike, user: user, reactable: post_record) }

    it 'returns the reaction kind for the user' do
      reaction

      expect(post_record.reaction_for(user)).to eq('dislike')
    end

    it 'uses loaded reactions when available' do
      reaction
      post_record.reactions.load

      expect(post_record.reaction_for(user)).to eq('dislike')
    end

    it 'returns nil when the user has not reacted' do
      expect(post_record.reaction_for(user)).to be_nil
    end
  end

  describe '#editable_by?' do
    let(:owner) { create(:user) }
    let(:other_user) { create(:user) }
    let(:admin) { create(:user, :admin) }
    let(:post_record) { create(:post, user: owner) }

    it 'returns false for guests' do
      expect(post_record.editable_by?(nil)).to be(false)
    end

    it 'returns true for owner within 15 minutes' do
      expect(post_record.editable_by?(owner)).to be(true)
    end

    it 'returns false for owner after 15 minutes' do
      post_record.update!(created_at: 16.minutes.ago)

      expect(post_record.editable_by?(owner)).to be(false)
    end

    it 'returns false for non-owner' do
      expect(post_record.editable_by?(other_user)).to be(false)
    end

    it 'returns true for admin' do
      post_record.update!(created_at: 16.minutes.ago)

      expect(post_record.editable_by?(admin)).to be(true)
    end
  end

  describe '#reactable_by?' do
    let(:owner) { create(:user) }
    let(:other_user) { create(:user) }
    let(:post_record) { create(:post, user: owner) }

    it 'returns false for guests' do
      expect(post_record.reactable_by?(nil)).to be(false)
    end

    it 'returns false for the owner' do
      expect(post_record.reactable_by?(owner)).to be(false)
    end

    it 'returns true for another user' do
      expect(post_record.reactable_by?(other_user)).to be(true)
    end
  end

  describe '#reportable_by?' do
    subject(:result) { post_record.reportable_by?(candidate_user) }

    let(:owner) { create(:user) }
    let(:other_user) { create(:user) }
    let(:post_record) { create(:post, user: owner) }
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
    let(:post_record) { build(:post, user: author, body: 'Hi @alice @author @ghost') }

    it 'returns active mentioned users from the shared extractor' do
      alice

      expect(post_record.mentioned_users).to eq([ alice ])
    end
  end

  describe 'mention notification callback' do
    before do
      allow(Notifications::CreateMentionNotificationsJob).to receive(:perform_async)
    end

    it 'does not enqueue the mention job for plain text' do
      create(:post, body: 'Plain forum post body')

      expect(Notifications::CreateMentionNotificationsJob).not_to have_received(:perform_async)
    end

    it 'enqueues the mention job for mention-like text' do
      post_record = create(:post, body: 'Hi @ghost')

      expect(Notifications::CreateMentionNotificationsJob).to have_received(:perform_async).with(
        described_class.name,
        post_record.id
      )
    end
  end
end

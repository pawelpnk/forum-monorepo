RSpec.describe Reactions::ToggleService do
  describe '#call' do
    subject(:call_service) { described_class.new(user: reacting_user, reactable: post_record, kind: kind).call }

    let(:owner) { create(:user) }
    let(:reacting_user) { create(:user) }
    let(:post_record) { create(:post, user: owner) }
    let(:kind) { 'like' }
    let(:like_reaction) { create(:reaction, user: reacting_user, reactable: post_record, kind: 'like') }
    let(:dislike_reaction) { create(:reaction, user: reacting_user, reactable: post_record, kind: 'dislike') }

    it 'creates like when no reaction exists' do
      expect { call_service }.to change(Reaction, :count).by(1)

      expect(post_record.reactions.last).to have_attributes(user: reacting_user, kind: 'like')
    end

    it 'creates dislike when no reaction exists' do
      described_class.new(user: reacting_user, reactable: post_record, kind: 'dislike').call

      expect(post_record.reactions.last).to be_dislike
    end

    it 'clicking same like removes reaction' do
      like_reaction

      expect { call_service }.to change(Reaction, :count).by(-1)
    end

    context 'when toggling a dislike' do
      let(:kind) { 'dislike' }

      it 'clicking same dislike removes reaction' do
        dislike_reaction

        expect { call_service }.to change(Reaction, :count).by(-1)
      end
    end

    context 'when switching to dislike' do
      let(:kind) { 'dislike' }

      it 'updates existing reaction' do
        like_reaction

        call_service

        expect(like_reaction.reload).to be_dislike
      end
    end

    it 'switching dislike to like updates existing reaction' do
      dislike_reaction

      call_service

      expect(dislike_reaction.reload).to be_like
    end

    it 'raises when owner reacts to own post' do
      expect {
        described_class.new(user: owner, reactable: post_record, kind: 'like').call
      }.to raise_error(ActiveRecord::RecordInvalid)
    end

    it 'raises when user reacts to self user profile' do
      expect {
        described_class.new(user: owner, reactable: owner, kind: 'like').call
      }.to raise_error(ActiveRecord::RecordInvalid)
    end
  end
end

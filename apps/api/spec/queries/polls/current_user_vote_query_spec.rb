RSpec.describe Polls::CurrentUserVoteQuery do
  describe '#call' do
    subject(:result) { described_class.new(poll: poll, current_user: current_user).call }

    let(:poll) { create(:poll) }
    let(:current_user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:poll_option) { create(:poll_option, poll: poll) }
    let(:other_option) { create(:poll_option, poll: poll) }
    let(:current_user_vote) { create(:poll_vote, poll: poll, poll_option: poll_option, user: current_user) }
    let(:other_user_vote) { create(:poll_vote, poll: poll, poll_option: other_option, user: other_user) }

    context 'without current user' do
      let(:current_user) { nil }

      it 'returns nil' do
        expect(result).to be_nil
      end
    end

    context 'when poll votes are loaded' do
      before do
        current_user_vote
        other_user_vote
        poll.poll_votes.load
        allow(poll).to receive(:vote_for).and_call_original
      end

      it 'returns current user vote from loaded poll votes' do
        expect(result).to eq(current_user_vote)
        expect(poll).not_to have_received(:vote_for)
      end
    end

    context 'when poll votes are not loaded' do
      before do
        current_user_vote
        allow(poll).to receive(:vote_for).and_call_original
      end

      it 'falls back to poll vote_for' do
        expect(result).to eq(current_user_vote)
        expect(poll).to have_received(:vote_for).with(current_user)
      end
    end

    context 'when current user has not voted' do
      before do
        other_user_vote
      end

      it 'returns nil' do
        expect(result).to be_nil
      end
    end
  end
end

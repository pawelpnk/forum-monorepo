RSpec.describe Polls::VoteCountsQuery do
  describe '#call' do
    subject(:result) { described_class.new(poll: poll).call }

    let(:poll) { create(:poll) }
    let(:first_option) { create(:poll_option, poll: poll) }
    let(:second_option) { create(:poll_option, poll: poll) }

    before do
      create(:poll_vote, poll: poll, poll_option: first_option)
      create(:poll_vote, poll: poll, poll_option: first_option)
      create(:poll_vote, poll: poll, poll_option: second_option)
    end

    it 'returns counts grouped by poll option id when poll votes are not loaded' do
      expect(result).to eq(
        first_option.id => 2,
        second_option.id => 1
      )
    end

    context 'when poll votes are loaded' do
      before do
        poll.poll_votes.load
      end

      it 'returns counts from loaded poll votes' do
        expect(result).to eq(
          first_option.id => 2,
          second_option.id => 1
        )
      end

      it 'preserves zero-default behavior' do
        expect(result[0]).to eq(0)
      end
    end
  end
end

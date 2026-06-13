RSpec.describe PollVote, type: :model do
  describe 'validations' do
    subject(:poll_vote) { build(:poll_vote, poll: poll, poll_option: poll_option, user: user) }

    let(:poll) { create(:poll) }
    let(:poll_option) { create(:poll_option, poll: poll) }
    let(:user) { create(:user) }

    it 'is valid' do
      expect(poll_vote).to be_valid
    end

    context 'when user already voted' do
      it 'is invalid' do
        create(:poll_vote, poll: poll, poll_option: poll_option, user: user)

        expect(poll_vote).not_to be_valid
        expect(poll_vote.errors[:user_id]).to include('has already voted in this poll')
      end
    end

    context 'when option belongs to another poll' do
      let(:poll_option) { create(:poll_option, poll: create(:poll)) }

      it 'is invalid' do
        expect(poll_vote).not_to be_valid
        expect(poll_vote.errors[:poll_option]).to include('must belong to poll')
      end
    end

    context 'when poll has expired' do
      let(:poll) { create(:poll, closes_at: 1.minute.ago) }

      it 'is invalid' do
        expect(poll_vote).not_to be_valid
        expect(poll_vote.errors[:poll]).to include('has ended')
      end
    end
  end
end

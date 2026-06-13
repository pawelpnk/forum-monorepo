RSpec.describe Polls::VoteService do
  subject(:call_service) { service.call }

  let(:service) do
    described_class.new(
      poll: poll,
      user: user,
      poll_option_id: poll_option.id
    )
  end
  let(:poll) { create(:poll) }
  let(:poll_option) { create(:poll_option, poll: poll) }
  let(:user) { create(:user) }

  it 'creates vote' do
    expect { call_service }.to change(PollVote, :count).by(1)
    expect(poll.poll_votes.last.poll_option).to eq(poll_option)
  end

  context 'when user already voted' do
    let(:other_option) { create(:poll_option, poll: poll) }

    it 'rejects duplicate vote and keeps existing vote' do
      create(:poll_vote, poll: poll, poll_option: other_option, user: user)

      expect { call_service }.to raise_error(ForbiddenError, 'You have already voted in this poll')
      expect(poll.poll_votes.find_by(user: user).poll_option).to eq(other_option)
    end
  end

  context 'when option belongs to another poll' do
    let(:poll_option) { create(:poll_option, poll: create(:poll)) }

    it 'raises record not found' do
      expect { call_service }.to raise_error(ActiveRecord::RecordNotFound)
    end
  end

  context 'when poll has expired' do
    let(:poll) { create(:poll, closes_at: 1.minute.ago) }

    it 'rejects the vote before creating a record' do
      expect { call_service }.to raise_error(ForbiddenError, 'This poll has ended') { |error|
        expect(error.code).to eq('poll_closed')
      }
      expect(PollVote.where(poll: poll, user: user)).to be_empty
    end
  end
end
